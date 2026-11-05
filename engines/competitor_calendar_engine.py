"""
Comic Radar OS - Competitor Release Calendar & Timeline Engine
engines/competitor_calendar_engine.py

Analyzes competitor publishing schedules, pre-orders, and volume cadence
to identify strategic release windows, competitive clashing risks, and
underserved market release gaps.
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
    with release status, publisher, and normalized date bins.
    """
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
        
        # If no explicit publication date, estimate based on preorder flag
        is_preorder = bool(r.get("is_preorder", 0))
        if not month_bin:
            month_bin = current_month_str if not is_preorder else "Upcoming Preorders"

        # Determine release category
        if is_preorder:
            status = "PREORDER"
        elif month_bin >= current_month_str:
            status = "SCHEDULED"
        else:
            status = "RELEASED"

        releases.append({
            "id": r["id"],
            "asin": r["asin"],
            "title": r["title"],
            "series_title": r["series_title"],
            "series_slug": r["series_slug"],
            "volume_number": r["volume_number"],
            "publisher": r["publisher"],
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
    and identifies release gap windows for counter-programming.
    """
    releases = get_competitor_releases()

    timeline_bins: Dict[str, List[Dict[str, Any]]] = defaultdict(list)
    publisher_counts: Dict[str, int] = defaultdict(int)
    format_counts: Dict[str, int] = defaultdict(int)

    for rel in releases:
        timeline_bins[rel["month_bin"]].append(rel)
        publisher_counts[rel["publisher"]] += 1
        format_counts[rel["format"]] += 1

    sorted_months = sorted([m for m in timeline_bins.keys() if m != "Upcoming Preorders"])
    monthly_density = []
    total_releases = len(releases)
    avg_per_month = total_releases / max(1, len(sorted_months))

    release_gaps = []
    clashing_risks = []

    for m in sorted_months:
        items = timeline_bins[m]
        count = len(items)
        density_status = "normal"
        if count >= avg_per_month * 1.5 and count > 3:
            density_status = "heavy_clashing"
            clashing_risks.append({
                "month": m,
                "release_count": count,
                "warning": f"Crowded release window: {count} competing titles scheduled.",
                "major_titles": [it["title"] for it in items[:3]]
            })
        elif count <= max(1, int(avg_per_month * 0.4)):
            density_status = "underserved_gap"
            release_gaps.append({
                "month": m,
                "release_count": count,
                "opportunity": f"Sparse competition window ({count} titles vs avg {avg_per_month:.1f}). Prime launch slot.",
                "counter_programming_viability": "HIGH"
            })

        monthly_density.append({
            "month": m,
            "count": count,
            "density_status": density_status,
            "releases": items
        })

    # Include unbinned preorders if present
    if "Upcoming Preorders" in timeline_bins:
        monthly_density.append({
            "month": "Upcoming Preorders",
            "count": len(timeline_bins["Upcoming Preorders"]),
            "density_status": "preorder_queue",
            "releases": timeline_bins["Upcoming Preorders"]
        })

    now_iso = datetime.now(timezone.utc).isoformat()
    return {
        "status": "success",
        "generated_at": now_iso,
        "target_genre": target_genre,
        "total_competitor_releases_tracked": total_releases,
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
