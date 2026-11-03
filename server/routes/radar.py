"""
Market Radar & Bestseller Telemetry Routes
"""
import io
import pandas as pd
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse, StreamingResponse

from core.config import CATEGORIES
from db.database import (
    save_scan,
    get_latest_scan_items,
    get_previous_scan_items,
    archive_blueprints
)
from scrapers.scanner import scrape_category
from engines.category_analytics import analyze_category_deepdive
from engines.analytics import (
    detect_volume_info,
    detect_publisher_category,
    estimate_daily_sales,
    evaluate_opportunity,
    extract_keywords_and_tropes,
    generate_actionable_insights,
    generate_comic_blueprints
)
from server.models import ScanRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Market Radar"])

@router.get("/api/categories")
async def get_categories():
    return CATEGORIES

@router.post("/api/scan")
async def trigger_scan(req: ScanRequest):
    cat_info = CATEGORIES.get(req.category_key)
    if not cat_info:
        return JSONResponse(status_code=400, content={"success": False, "error": "Invalid category key."})
    
    result = scrape_category(cat_info["url"], partner_tag=req.partner_tag, max_pages=req.pages)
    if not result["success"]:
        return JSONResponse(status_code=500, content=result)
    
    items = result["items"]
    scan_id = save_scan(req.category_key, cat_info["name"], items)
    # Keep Trope Dictionary example ASINs in sync with the newest charting titles
    try:
        from tropes.trope_dictionary import refresh_trope_examples
        refresh_trope_examples()
    except Exception:
        pass
    return {"success": True, "scan_id": scan_id, "item_count": len(items)}

@router.get("/api/category-deepdive")
async def get_category_deepdive_endpoint(category: str = Query("comics_main")):
    _, items = get_latest_scan_items(category)
    all_cat_items = {}
    for cat_k in CATEGORIES.keys():
        _, cat_items = get_latest_scan_items(cat_k)
        if cat_items:
            all_cat_items[cat_k] = cat_items
    
    result = analyze_category_deepdive(category, items, all_cat_items)
    return sanitize_for_json({"success": True, "data": result})

@router.get("/api/data")
async def get_dashboard_data(category: str = Query("comics_main"), filter_trademarks: bool = Query(True)):
    cat_info = CATEGORIES.get(category, CATEGORIES["comics_main"])
    scanned_at, items = get_latest_scan_items(category)
    prev_scanned_at, prev_dict = get_previous_scan_items(category)

    if not items:
        return {
            "has_data": False,
            "category_key": category,
            "category_name": cat_info["name"]
        }

    df = pd.DataFrame(items)

    # 1. Delta
    def calc_delta(row):
        key = row["asin"] if row["asin"] else row["title"]
        if key not in prev_dict:
            return "NEW"
        prev_r = prev_dict[key]
        delta = prev_r - row["rank"]
        return f"+{delta}" if delta > 0 else (str(delta) if delta < 0 else "0")

    df["delta"] = df.apply(calc_delta, axis=1) if prev_dict else "–"

    # 2. Volume & Publisher Detection
    vol_infos = df["title"].apply(detect_volume_info)
    df["volume_type"] = [v["type"] for v in vol_infos]
    df["volume_label"] = [v["label"] for v in vol_infos]
    df["pub_category"] = df.apply(lambda r: detect_publisher_category(r["title"], r.get("author", "")), axis=1)

    # 3. Sales & Revenue Estimator
    df["est_daily_sales"] = df["rank"].apply(lambda r: estimate_daily_sales(r, category))
    df["est_daily_revenue"] = df.apply(
        lambda r: round(r["est_daily_sales"] * (r["price"] if pd.notnull(r["price"]) else 13.99), 2),
        axis=1
    )

    # 4. Opportunity Scoring
    df["opp_tags"] = df.apply(evaluate_opportunity, axis=1)

    # 5. Keywords & Insights (with Trademark Filter flag)
    kw_df = extract_keywords_and_tropes(df, top_n=25, filter_trademarks=filter_trademarks)
    insights = generate_actionable_insights(df, cat_info["name"])
    blueprints = generate_comic_blueprints(df, kw_df)
    
    # Auto-archive generated concepts into permanent SQLite Idea Vault
    archive_blueprints(category, blueprints)

    # Format Breakdown
    format_counts = df[df["format"] != "Unbekannt"]["format"].value_counts().to_dict()
    volume_counts = df["volume_type"].value_counts().to_dict()

    # Clean NaNs to None for compliant JSON serialization
    enriched_items = df.astype(object).where(pd.notnull(df), None).to_dict(orient="records")

    return sanitize_for_json({
        "has_data": True,
        "category_key": category,
        "category_name": cat_info["name"],
        "scanned_at": scanned_at,
        "prev_scanned_at": prev_scanned_at,
        "kpi": {
            "total_items": len(df),
            "est_daily_revenue": round(df["est_daily_revenue"].sum(), 2),
            "vol1_pct": insights.get("vol1_pct", 0),
            "price_sweetspot": insights.get("price_sweetspot", "$11.99 - $16.99"),
            "top20_median_price": insights.get("top20_median_price", "$14.99"),
            "breakout_count": insights.get("breakout_count", 0),
            "dominant_format": insights.get("dominant_format", "Paperback"),
            "indie_pct": insights.get("indie_pct", 0)
        },
        "insights": insights,
        "blueprints": blueprints,
        "keywords": kw_df.to_dict(orient="records") if not kw_df.empty else [],
        "format_breakdown": format_counts,
        "volume_breakdown": volume_counts,
        "items": enriched_items
    })

@router.get("/api/export-csv")
async def export_csv(category: str = Query("comics_main")):
    _, items = get_latest_scan_items(category)
    if not items:
        return JSONResponse(status_code=404, content={"error": "No data found to export."})

    df = pd.DataFrame(items)
    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)

    response = StreamingResponse(iter([stream.getvalue()]), media_type="text/csv")
    response.headers["Content-Disposition"] = f"attachment; filename=comic_bestsellers_{category}.csv"
    return response
