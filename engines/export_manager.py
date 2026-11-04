"""
Comic Radar OS - Structured Export Utility Subsystem (export_manager.py)
Implements Phase 5 Hardening & Production Reliability of CMDIS.

Provides structured export transformers for:
1. Canonical JSON (with complete Layer A data provenance audit metadata).
2. Tabular CSV (for spreadsheet tools, financial models, and executive BI dashboards).
3. Presentation Markdown briefs.
"""

import io
import csv
import json
from typing import Any, Dict, List, Optional
from engines.cross_suite_pipeline import export_executive_brief_markdown
from db.db_historical_warehouse import get_bsr_history, get_price_history, get_review_history
from db.db_comic_ontology import get_series_hierarchy


def export_report_to_json(report: Dict[str, Any], indent: int = 2) -> str:
    """Exports an Executive Opportunity Report to formatted JSON string."""
    return json.dumps(report, indent=indent, default=str)


def export_report_to_csv(report: Dict[str, Any]) -> str:
    """
    Transforms an Executive Opportunity Report into clean tabular CSV format.
    Combines factor contributions, market saturation metrics, volume decay, and 12-month finances.
    """
    output = io.StringIO()
    writer = csv.writer(output)

    # 1. Header & Executive Summary
    title = report.get("title", "Comic Project")
    genre = report.get("primary_genre", "Comics")
    cos = report.get("commercial_opportunity_score", {})

    writer.writerow(["EXECUTIVE OPPORTUNITY BRIEF", title])
    writer.writerow(["Primary Genre", genre])
    writer.writerow(["Generated At", report.get("generated_at", "")])
    writer.writerow(["COS Score (0-100)", cos.get("cos_score", "")])
    writer.writerow(["Institutional Grade", cos.get("grade", "")])
    writer.writerow(["Verdict", cos.get("verdict", "")])
    writer.writerow(["Recommendation", cos.get("recommendation", "")])
    writer.writerow([])

    # 2. COS Dimension Contributions
    writer.writerow(["COS DIMENSION BREAKDOWN", "Score (0-100)", "Points Contributed", "Grade", "Weight"])
    for key, f in cos.get("factor_breakdown", {}).items():
        writer.writerow([
            f.get("label", key),
            f.get("score", 0),
            f.get("points_contributed", 0),
            f.get("grade", ""),
            round(f.get("weight", 0), 2)
        ])
    writer.writerow([])

    # 3. Market Saturation
    sat = report.get("market_saturation", {}).get("saturation", {})
    writer.writerow(["MARKET SATURATION METRICS", "Value"])
    writer.writerow(["Market State", sat.get("market_state", "")])
    writer.writerow(["Genre Saturation Index (GSI)", sat.get("genre_saturation_index", "")])
    writer.writerow(["Active Competitors", sat.get("active_competitors", "")])
    writer.writerow(["Median Monthly Sales / Title", sat.get("median_monthly_sales_per_title", "")])
    writer.writerow([])

    # 4. Series Decay Benchmarks
    decay = report.get("series_decay_benchmark", {})
    writer.writerow(["SERIES FUNNEL BENCHMARKS", "Value"])
    writer.writerow(["Retention Tier", decay.get("retention_tier", "")])
    writer.writerow(["Vol 1 -> Vol 2 Retention %", decay.get("vol1_to_vol2_retention_pct", "")])
    writer.writerow(["Cumulative Retention %", decay.get("cumulative_retention_pct", "")])
    writer.writerow(["Backlist Stabilization Floor %", decay.get("backlist_stabilization_floor_pct", "")])
    writer.writerow([])

    # 5. Financial Scenarios
    fin = report.get("financial_scenarios", {})
    scenarios = fin.get("scenarios", {})
    writer.writerow(["PREDICTIVE FINANCIAL SCENARIOS (12-MONTH)", "Monthly Units", "12-Mo Volume", "12-Mo Gross ($)", "12-Mo Net Profit ($)", "Breakeven (Mos)"])
    for _, sc in scenarios.items():
        proj = sc.get("projections", {})
        writer.writerow([
            sc.get("label", ""),
            sc.get("monthly_units", 0),
            proj.get("12_month_units", 0),
            proj.get("12_month_gross_revenue", 0.0),
            proj.get("12_month_net_profit", 0.0),
            sc.get("months_to_breakeven", 0.0)
        ])

    return output.getvalue()


def export_asin_time_series_to_csv(asin: str, lookback_days: int = 90) -> str:
    """Exports historical BSR and price time-series snapshots for an ASIN to CSV."""
    bsr_pts = get_bsr_history(asin, days=lookback_days)
    price_pts = get_price_history(asin, days=lookback_days)
    rev_pts = get_review_history(asin, days=lookback_days)

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow(["ASIN HISTORICAL TIME-SERIES WAREHOUSE EXPORT", asin.upper()])
    writer.writerow(["Snapshot Date", "BSR Rank", "Category", "Price ($)", "Discount %", "Reviews Count", "Rating", "Review Velocity / Week"])

    # Build chronological timeline keyed by timestamp
    dates = sorted(list(set([p["captured_at"] for p in bsr_pts] + [p["captured_at"] for p in price_pts])))

    bsr_map = {p["captured_at"]: p for p in bsr_pts}
    price_map = {p["captured_at"]: p for p in price_pts}
    rev_map = {p["captured_at"]: p for p in rev_pts}

    for d in dates:
        b = bsr_map.get(d, {})
        p = price_map.get(d, {})
        r = rev_map.get(d, {})
        writer.writerow([
            d,
            b.get("bsr_rank", ""),
            b.get("category_key", ""),
            p.get("price", ""),
            p.get("discount_pct", ""),
            r.get("reviews_count", ""),
            r.get("rating_score", ""),
            r.get("velocity_per_week", "")
        ])

    return output.getvalue()


def export_series_hierarchy_to_json(series_id: int) -> Optional[str]:
    """Serializes the full relational comic ontology hierarchy for a series to JSON."""
    hierarchy = get_series_hierarchy(series_id)
    if not hierarchy:
        return None
    return json.dumps(hierarchy, indent=2, default=str)
