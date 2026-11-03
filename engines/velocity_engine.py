"""
Comic Radar OS - Movers, Climbers & Rank Velocity Analytics Engine.
Calculates consecutive scan rank shifts, breakout surges, and evergreen anchors
from timestamped crawl intervals in data/live_telemetry.db.
"""
from typing import Dict, Any, List, Optional
from db.db_telemetry import get_telemetry_connection
from core.config import CATEGORIES
from engines.kdp_economics import estimate_daily_sales

def get_category_scans_summary(category_key: str = "comics_main", limit: int = 10) -> List[Dict[str, Any]]:
    """Fetches chronological scan timestamps for a category."""
    conn = get_telemetry_connection()
    c = conn.cursor()
    c.execute(
        "SELECT id, category_key, category_name, scanned_at, item_count FROM scans WHERE category_key = ? ORDER BY id DESC LIMIT ?",
        (category_key, limit)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows

def compute_movers_and_shakers(category_key: str = "comics_main") -> Dict[str, Any]:
    """
    Computes Movers, Climbers & Rank Velocity metrics by comparing the latest two scans
    and multi-scan historical consistency in live_telemetry.db.
    """
    conn = get_telemetry_connection()
    c = conn.cursor()
    
    # 1. Fetch recent scans for this category
    c.execute(
        "SELECT id, scanned_at, item_count FROM scans WHERE category_key = ? ORDER BY id DESC LIMIT 5",
        (category_key,)
    )
    scans = [dict(r) for r in c.fetchall()]
    
    cat_info = CATEGORIES.get(category_key, {"name": category_key.replace("_", " ").title()})
    
    if not scans:
        conn.close()
        return {
            "has_data": False,
            "category_key": category_key,
            "category_name": cat_info["name"],
            "scans_count": 0,
            "summary": {
                "top_climber": None,
                "top_newcomer": None,
                "volatility_score": 0.0,
                "tracked_items_count": 0
            },
            "climbers": [],
            "new_entrants": [],
            "evergreen": [],
            "fallers": [],
            "all_items": []
        }
        
    latest_scan_id = scans[0]["id"]
    latest_scan_time = scans[0]["scanned_at"]
    
    # 2. Get all items in the latest scan
    c.execute("SELECT * FROM items WHERE scan_id = ? ORDER BY rank ASC", (latest_scan_id,))
    latest_items = [dict(r) for r in c.fetchall()]
    
    # 3. Get previous scan items if available
    prev_items_map = {}
    prev_scan_time = None
    if len(scans) > 1:
        prev_scan_id = scans[1]["id"]
        prev_scan_time = scans[1]["scanned_at"]
        c.execute("SELECT asin, title, rank, price FROM items WHERE scan_id = ?", (prev_scan_id,))
        for r in c.fetchall():
            key = (r["asin"].strip().upper() if r["asin"] else "") or r["title"].strip().lower()
            prev_items_map[key] = dict(r)
            
    # 4. Multi-scan presence for Evergreen Anchor index (across all available scans)
    all_scan_ids = [s["id"] for s in scans]
    history_by_asin = {}
    if len(all_scan_ids) > 1:
        placeholders = ",".join("?" for _ in all_scan_ids)
        c.execute(f"SELECT scan_id, asin, title, rank FROM items WHERE scan_id IN ({placeholders})", all_scan_ids)
        for r in c.fetchall():
            key = (r["asin"].strip().upper() if r["asin"] else "") or r["title"].strip().lower()
            if key not in history_by_asin:
                history_by_asin[key] = []
            history_by_asin[key].append(dict(r))
            
    conn.close()
    
    # 5. Process items and calculate deltas
    climbers = []
    new_entrants = []
    fallers = []
    evergreen = []
    processed_all = []
    total_delta_abs = 0
    matched_count = 0
    
    for item in latest_items:
        asin = (item.get("asin") or "").strip().upper()
        title = item.get("title", "")
        rank = item.get("rank") or 100
        price = float(item.get("price") or 12.99)
        
        lookup_key = asin if asin else title.strip().lower()
        prev_data = prev_items_map.get(lookup_key)
        
        daily_sales = estimate_daily_sales(rank, category_key)
        
        if prev_data:
            prev_rank = prev_data["rank"]
            delta = prev_rank - rank  # e.g. 50 - 20 = +30 (climbed 30 spots)
            delta_str = f"+{delta}" if delta > 0 else (str(delta) if delta < 0 else "0")
            status = "climber" if delta > 0 else ("faller" if delta < 0 else "stable")
            total_delta_abs += abs(delta)
            matched_count += 1
            prev_daily_sales = estimate_daily_sales(prev_rank, category_key)
            sales_surge_units = max(0, daily_sales - prev_daily_sales)
        else:
            prev_rank = None
            delta = 0
            delta_str = "NEW"
            status = "new_entrant"
            sales_surge_units = daily_sales
            
        enhanced_item = {
            **item,
            "prev_rank": prev_rank,
            "delta": delta,
            "delta_str": delta_str,
            "status": status,
            "est_daily_sales": daily_sales,
            "sales_surge_units": sales_surge_units,
            "formatted_price": f"${price:.2f}"
        }
        processed_all.append(enhanced_item)
        
        if status == "climber":
            climbers.append(enhanced_item)
        elif status == "new_entrant":
            new_entrants.append(enhanced_item)
        elif status == "faller":
            fallers.append(enhanced_item)
            
        # Check Evergreen condition: in top 50 across all tracked scans
        item_history = history_by_asin.get(lookup_key, [])
        if len(scans) >= 2 and len(item_history) == len(scans):
            if all(h["rank"] <= 50 for h in item_history):
                avg_rank = round(sum(h["rank"] for h in item_history) / len(item_history), 1)
                evergreen.append({
                    **enhanced_item,
                    "avg_rank": avg_rank,
                    "scans_held": len(item_history),
                    "rank_range": f"#{min(h['rank'] for h in item_history)} - #{max(h['rank'] for h in item_history)}"
                })
                
    # Sort categories
    climbers.sort(key=lambda x: x["delta"], reverse=True)
    new_entrants.sort(key=lambda x: x["rank"])
    fallers.sort(key=lambda x: x["delta"])  # largest negative first
    evergreen.sort(key=lambda x: x["avg_rank"])
    
    volatility_score = round(total_delta_abs / max(1, matched_count), 1) if matched_count > 0 else 0.0
    
    top_climber = climbers[0] if climbers else None
    top_newcomer = new_entrants[0] if new_entrants else None
    
    return {
        "has_data": True,
        "category_key": category_key,
        "category_name": cat_info["name"],
        "scans_count": len(scans),
        "latest_scan_time": latest_scan_time,
        "previous_scan_time": prev_scan_time,
        "summary": {
            "top_climber": top_climber,
            "top_newcomer": top_newcomer,
            "volatility_score": volatility_score,
            "tracked_items_count": len(latest_items),
            "climbers_count": len(climbers),
            "new_entrants_count": len(new_entrants),
            "evergreen_count": len(evergreen),
            "fallers_count": len(fallers)
        },
        "climbers": climbers,
        "new_entrants": new_entrants,
        "evergreen": evergreen,
        "fallers": fallers,
        "all_items": processed_all
    }
