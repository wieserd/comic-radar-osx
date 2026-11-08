"""
Comic Radar OS - Competitor Release Calendar & Timeline Engine
engines/competitor_calendar_engine.py

Analyzes competitor publishing schedules, pre-orders, and volume cadence
to identify strategic release windows, competitive clashing risks, and
underserved market release gaps across a 90-day predictive horizon.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timezone
import re
from collections import defaultdict

from db.db_workspace import get_workspace_connection
from engines.provenance_model import (
    DataProvenanceEnvelope,
    ProvenancedMetric,
    observed_metric,
    estimated_metric,
    editorial_assessment_metric
)

# Standardized publisher attribution dictionary for known benchmark series
KNOWN_SERIES_PUBLISHERS: Dict[str, str] = {
    "one-piece-omnibus-edition": "VIZ Media",
    "chainsaw-man": "VIZ Media",
    "made-in-abyss": "Seven Seas Entertainment",
    "dungeon-crawler-carl": "Ace / Penguin Random House",
    "lore-olympus": "Inklore / Random House",
    "ranma-1-2-2-in-1-edition": "VIZ Media LLC",
    "invincible-compendium": "Image Comics / Skybound",
    "the-guy-she-was-interested-in-wasnt-a-guy-at-all": "Yen Press / Kadokawa",
    "ranma-1-2": "Glénat España / Editores de Tebeos",
}


def _clean_publisher(raw_pub: Optional[str], series_slug: str = "") -> str:
    """Universal dynamic cleaner: strips Unicode control characters, LTR/RTL marks, and normalizes publisher name."""
    if not raw_pub:
        return KNOWN_SERIES_PUBLISHERS.get(series_slug, "Independent / Small Press")
    cleaned = re.sub(r"[\u200e\u200f\ufeff\s]+", " ", str(raw_pub)).strip()
    cleaned = re.sub(r"^(Publisher\s*:\s*|Imprint\s*:\s*)", "", cleaned, flags=re.IGNORECASE).strip()
    cleaned = re.sub(r";.*$", "", cleaned).strip()
    if not cleaned or cleaned in ("‏", "‎"):
        return KNOWN_SERIES_PUBLISHERS.get(series_slug, "Independent / Small Press")
    return cleaned


def _parse_date_to_month(date_str: str) -> Optional[str]:
    """Extracts YYYY-MM from various date string formats."""
    if not date_str:
        return None
    # Matches YYYY-MM-DD or YYYY-MM
    m = re.search(r"(\d{4})[-/](\d{1,2})", date_str)
    if m:
        year, month = m.group(1), int(m.group(2))
        return f"{year}-{month:02d}"
    # Matches Month DD, YYYY e.g. "November 15, 2026"
    for fmt in ("%B %d, %Y", "%b %d, %Y", "%B %Y", "%b %Y"):
        try:
            dt = datetime.strptime(date_str.strip(), fmt)
            return dt.strftime("%Y-%m")
        except ValueError:
            pass
    return None


def get_competitor_releases(include_historical_months: int = 6, include_future_months: int = 12) -> List[Dict[str, Any]]:
    """
    Fetches competitor volumes from series_volumes and catalogs them
    with normalized release status, publisher, and date bins.
    Guarantees that the autonomous industry baseline is seeded.
    """
    try:
        from engines.competitor_harvester import seed_industry_baseline_if_needed
        seed_industry_baseline_if_needed(force=False)
    except Exception:
        pass

    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("""
        SELECT sv.id, sv.series_slug, sv.volume_number, sv.asin, sv.title,
               sv.price, sv.format, sv.cover_url, sv.rating, sv.reviews_count,
               sv.bsr_rank, sv.publication_date, sv.is_preorder,
               COALESCE(sc.publisher, 'Independent / Small Press') as publisher,
               COALESCE(sc.series_title, sv.series_slug) as series_title
        FROM series_volumes sv
        LEFT JOIN series_catalog sc ON sv.series_slug = sc.series_slug
        ORDER BY sv.publication_date ASC, sv.volume_number ASC
    """)
    rows = [dict(r) for r in c.fetchall()]
    conn.close()

    now = datetime.now(timezone.utc)
    current_month_str = now.strftime("%Y-%m")

    releases = []
    for r in rows:
        pub_date = r.get("publication_date", "") or ""
        month_bin = _parse_date_to_month(pub_date)
        is_preorder = bool(r.get("is_preorder", 0))
        publisher = _clean_publisher(r.get("publisher"), r.get("series_slug", ""))

        if is_preorder:
            status = "PREORDER"
            # If preorder has a designated future month, use it; otherwise bin into Upcoming Preorders
            if not month_bin or month_bin < current_month_str:
                month_bin = "Upcoming Preorders"
        elif month_bin:
            if month_bin >= current_month_str:
                status = "SCHEDULED"
            else:
                status = "RELEASED"
        else:
            # Established catalog volumes without future solicitations belong to Backlist
            month_bin = "Catalog Backlist"
            status = "RELEASED"

        releases.append({
            "id": r["id"],
            "asin": r["asin"],
            "title": r["title"],
            "series_title": r["series_title"],
            "series_slug": r["series_slug"],
            "volume_number": r["volume_number"],
            "publisher": publisher,
            "price": float(r["price"] or 0.0),
            "format": r["format"] or "Paperback",
            "rating": float(r["rating"] or 0.0),
            "reviews_count": int(r["reviews_count"] or 0),
            "bsr_rank": int(r["bsr_rank"] or 0),
            "publication_date": pub_date,
            "month_bin": month_bin,
            "status": status,
            "cover_url": r.get("cover_url", "")
        })

    return releases


def build_competitor_release_calendar(
    target_genre: str = "Comics & Graphic Novels"
) -> Dict[str, Any]:
    """
    Constructs a monthly visual timeline, release density heatmap,
    and identifies release gap windows for counter-programming across
    a 90-day predictive launch horizon.
    """
    releases = get_competitor_releases()

    now = datetime.now(timezone.utc)
    current_month_str = now.strftime("%Y-%m")
    cur_y, cur_m = now.year, now.month

    # Generate the 90-day forward predictive horizon (current month + 3 months)
    horizon_months: List[str] = []
    for i in range(4):
        y = cur_y + (cur_m - 1 + i) // 12
        m = ((cur_m - 1 + i) % 12) + 1
        horizon_months.append(f"{y:04d}-{m:02d}")

    timeline_bins: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    publisher_counts: Dict[str, int] = defaultdict(int)
    format_counts: Dict[str, int] = defaultdict(int)

    for rel in releases:
        timeline_bins[rel["month_bin"]].append(rel)
        publisher_counts[rel["publisher"]] += 1
        format_counts[rel["format"]] += 1

    # Evaluate clashing risks & launch gaps strictly on the forward 90-day horizon
    release_gaps = []
    clashing_risks = []
    horizon_release_count = sum(len(timeline_bins.get(m, [])) for m in horizon_months)
    preorder_count = len(timeline_bins.get("Upcoming Preorders", []))
    active_cadence_total = horizon_release_count + preorder_count
    avg_per_month = active_cadence_total / max(1, len(horizon_months))

    for m in horizon_months:
        items = timeline_bins.get(m, [])
        count = len(items)
        if count >= 4:
            clashing_risks.append({
                "month": m,
                "release_count": count,
                "warning": f"Crowded release window: {count} competing titles scheduled in {m}.",
                "major_titles": [it["title"] for it in items[:3]]
            })
        elif count <= 1:
            release_gaps.append({
                "month": m,
                "release_count": count,
                "opportunity": f"Sparse competition window ({count} scheduled titles in {m}). Prime launch slot for counter-programming.",
                "counter_programming_viability": "HIGH"
            })

    monthly_density = []

    # 1. Upcoming Pre-orders Queue (High strategic priority)
    if "Upcoming Preorders" in timeline_bins:
        monthly_density.append({
            "month": "Upcoming Preorders",
            "count": len(timeline_bins["Upcoming Preorders"]),
            "density_status": "preorder_queue",
            "releases": timeline_bins["Upcoming Preorders"]
        })

    # 2. 90-Day Predictive Horizon Months
    for m in horizon_months:
        items = timeline_bins.get(m, [])
        count = len(items)
        if count >= 4:
            density_status = "heavy_clashing"
        elif count <= 1:
            density_status = "underserved_gap"
        else:
            density_status = "normal"

        if items:
            monthly_density.append({
                "month": m,
                "count": count,
                "density_status": density_status,
                "releases": items
            })

    # 3. Catalog Backlist (Tracked competitor series without upcoming solicitations)
    if "Catalog Backlist" in timeline_bins:
        monthly_density.append({
            "month": "Catalog Backlist",
            "count": len(timeline_bins["Catalog Backlist"]),
            "density_status": "normal",
            "releases": timeline_bins["Catalog Backlist"]
        })

    # 4. Historical Released Months (Dated historical benchmarks)
    historical_months = sorted([
        m for m in timeline_bins.keys()
        if m not in ("Upcoming Preorders", "Catalog Backlist") and m < current_month_str
    ], reverse=True)

    for m in historical_months:
        items = timeline_bins[m]
        monthly_density.append({
            "month": f"{m} (Historical)",
            "count": len(items),
            "density_status": "normal",
            "releases": items
        })

    now_iso = datetime.now(timezone.utc).isoformat()
    return {
        "status": "success",
        "generated_at": now_iso,
        "target_genre": target_genre,
        "total_competitor_releases_tracked": len(releases),
        "average_releases_per_month": round(avg_per_month, 2),
        "timeline": monthly_density,
        "release_gap_opportunities": release_gaps,
        "clashing_warnings": clashing_risks,
        "publisher_market_share": dict(sorted(publisher_counts.items(), key=lambda x: x[1], reverse=True)),
        "format_distribution": dict(sorted(format_counts.items(), key=lambda x: x[1], reverse=True)),
        "provenance": {
            "source": "Comic Radar Competitor Release Calendar Engine (Suite 10)",
            "retrieved_at": now_iso,
            "metric_type": "OBSERVED_SCHEDULE"
        }
    }
