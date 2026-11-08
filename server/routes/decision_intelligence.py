"""
Comic Radar OS - Decision Intelligence & Cross-Suite Pipeline API Router
server/routes/decision_intelligence.py

Exposes REST API endpoints for:
1. Executive Opportunity Brief synthesis (/api/intelligence/pipeline/synthesize)
2. Markdown Executive Brief export (/api/intelligence/pipeline/export-brief)
3. Consolidated Opportunity Inbox (/api/intelligence/inbox)
4. Ontological & Custom Series Decay analysis (/api/intelligence/series-decay)
5. Historical Model Backtesting (/api/intelligence/backtest/{asin})
"""

from fastapi import APIRouter, HTTPException, Query, Body
from typing import Any, Dict, List, Optional
from pydantic import BaseModel

from engines.cross_suite_pipeline import (
    synthesize_executive_opportunity_report,
    export_executive_brief_markdown
)
from engines.opportunity_alerts_engine import generate_consolidated_opportunity_inbox
from engines.series_decay_engine import (
    analyze_series_decay_from_ontology,
    analyze_series_decay_from_volumes
)
from engines.backtesting_harness import evaluate_backtest_window
from engines.competitor_calendar_engine import build_competitor_release_calendar
from engines.competitor_harvester import (
    harvest_market_solicitations,
    seed_industry_baseline_if_needed
)
from engines.publisher_share_engine import build_publisher_share_matrix
from engines.industry_wire_engine import (
    get_industry_wire_feed,
    sync_industry_wire_feed
)
from engines.scheduled_reports import (
    generate_weekly_market_digest,
    list_weekly_digests,
    get_weekly_digest
)
from engines.international_market_engine import (
    REGIONAL_FORMAT_SPECS,
    evaluate_cross_market_opportunity,
    convert_currency
)
from db.db_workspace import (
    save_search_query,
    list_saved_search_queries,
    get_saved_search_query,
    delete_saved_search_query
)
from db.db_portfolio import get_my_books

router = APIRouter(prefix="/api/intelligence", tags=["Decision Intelligence"])


class ConceptInput(BaseModel):
    title: str = "Untitled Comic Project"
    primary_genre: str = "Comics & Graphic Novels"
    synopsis: Optional[str] = ""
    active_competitors: Optional[int] = 85
    median_monthly_sales: Optional[float] = 320.0
    review_growth_rate_pct: Optional[float] = 18.0
    rank_velocity_momentum: Optional[str] = "accelerating"
    retail_price: Optional[float] = 14.99
    print_unit_cost: Optional[float] = 3.85
    production_budget: Optional[float] = 4500.0
    royalty_pct: Optional[float] = 0.70
    comp_reader_reviews: Optional[List[str]] = None
    comp_volumes: Optional[List[Dict[str, Any]]] = None


class CustomDecayInput(BaseModel):
    series_title: str = "Custom Series"
    category_key: str = "comics_main"
    volumes: List[Dict[str, Any]]


@router.post("/pipeline/synthesize")
async def synthesize_pipeline_report(payload: ConceptInput):
    """Executes the full cross-suite intelligence pipeline for a concept."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        report = synthesize_executive_opportunity_report(data)
        return {"status": "success", "report": report}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/pipeline/export-brief")
async def export_brief_markdown(payload: ConceptInput):
    """Renders an Executive Opportunity Brief in structured presentation Markdown."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        report = synthesize_executive_opportunity_report(data)
        markdown_text = export_executive_brief_markdown(report)
        return {
            "status": "success",
            "title": payload.title,
            "markdown": markdown_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/inbox")
async def get_opportunity_inbox():
    """
    Consolidates high-priority signals (title surges, blue ocean breakouts,
    competitor gaps) into a single operational opportunity feed.
    """
    try:
        # Load user-tracked portfolio books
        my_books = get_my_books()
        tracked = [{"asin": b.get("asin", ""), "title": b.get("title", "")} for b in my_books]

        inbox = generate_consolidated_opportunity_inbox(tracked_titles=tracked)
        return {"status": "success", "inbox": inbox}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/series-decay/ontology/{series_id}")
async def get_ontology_series_decay(series_id: int):
    """Analyzes volume decay for a series tracked in the Comic Ontology."""
    decay = analyze_series_decay_from_ontology(series_id)
    if not decay:
        raise HTTPException(status_code=404, detail=f"Series ID {series_id} not found in ontology.")
    return {"status": "success", "decay_analysis": decay}


@router.post("/series-decay/custom")
async def get_custom_series_decay(payload: CustomDecayInput):
    """Analyzes volume-to-volume decay for a supplied list of volume objects."""
    decay = analyze_series_decay_from_volumes(
        volumes=payload.volumes,
        series_title=payload.series_title,
        category_key=payload.category_key
    )
    return {"status": "success", "decay_analysis": decay}


@router.get("/backtest/{asin}")
async def get_model_backtest(asin: str, lookback_days: int = Query(60, ge=7, le=365)):
    """Runs longitudinal backtest on the BSR sales model against warehouse time-series."""
    res = evaluate_backtest_window(asin=asin, lookback_days=lookback_days)
    return {"status": "success", "backtest_results": res}


# ----------------- SPRINT 1 CAPABILITIES -----------------

class SavedSearchInput(BaseModel):
    name: str = "Saved Search Profile"
    query_text: Optional[str] = ""
    category_key: Optional[str] = "comics_main"
    min_rank: Optional[int] = 0
    max_rank: Optional[int] = 0
    min_price: Optional[float] = 0.0
    max_price: Optional[float] = 0.0
    trope_filter: Optional[str] = ""
    format_filter: Optional[str] = ""
    sort_by: Optional[str] = "rank_asc"
    notes: Optional[str] = ""


class InternationalEvalInput(BaseModel):
    title: str = "Licensed Comic Concept"
    source_region: str = "japan"
    target_region: str = "us"
    source_format: str = "tankobon"
    domestic_price: Optional[float] = None
    domestic_units_sold: Optional[int] = 25000
    genre: Optional[str] = "Fantasy Romance"


@router.get("/competitor-calendar")
async def get_competitor_release_calendar(
    target_genre: str = Query("Comics & Graphic Novels"),
    force_sync: bool = Query(False)
):
    """
    Renders competitor publishing timeline, monthly release density,
    clashing warnings, and counter-programming release gap opportunities.
    """
    try:
        if force_sync:
            harvest_market_solicitations()
        calendar = build_competitor_release_calendar(target_genre=target_genre)
        return calendar
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/competitor-calendar/sync")
async def sync_competitor_calendar_endpoint():
    """
    Autonomous market solicitations sync: discovers upcoming comic and manga
    solicitations across all major and independent publishers without requiring
    manual ASIN input.
    """
    try:
        harvest_result = harvest_market_solicitations()
        calendar = build_competitor_release_calendar()
        return {
            "status": "success",
            "message": "Market solicitations synchronized successfully.",
            "harvest": harvest_result,
            "calendar": calendar
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/publisher-share")
async def get_publisher_share_matrix(
    category_key: str = Query("all", description="Category filter ('all', 'comics_main', 'manga')"),
    scope: str = Query("active", description="Data scope ('active' for latest chart snapshot, 'all' for historical)")
):
    """
    Renders corporate conglomerate Big-4 vs Indie market share distribution,
    dominant imprint league table, pricing umbrella spreads, and strategic attack directives.
    """
    try:
        data = build_publisher_share_matrix(category_key=category_key, scope=scope)
        return data
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/industry-wire")
async def get_industry_wire(
    category: str = Query("ALL", description="Signal category (ALL, LICENSING, SOLICITATIONS, DISTRIBUTION, FORMAT_STANDARDS, MARKET_PULSE)"),
    publisher: str = Query("ALL", description="Publisher filter"),
    search: str = Query("", description="Keyword search query")
):
    """
    Renders live industry wire dispatches, publisher licensing acquisitions,
    distribution logistics shakeups, and actionable creator takeaways.
    """
    try:
        return get_industry_wire_feed(category=category, publisher=publisher, search=search)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/industry-wire/sync")
async def sync_industry_wire():
    """
    Synchronizes industry wire dispatches with real-time publisher catalogs and calendar feeds.
    """
    try:
        return sync_industry_wire_feed()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/searches")
async def get_all_saved_searches():
    """Lists all saved arbitrary search queries and telemetry filter profiles."""
    try:
        queries = list_saved_search_queries()
        return {"status": "success", "searches": queries, "count": len(queries)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/searches")
async def create_saved_search(payload: SavedSearchInput):
    """Saves an arbitrary search query and telemetry filter configuration."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        res = save_search_query(data)
        return {"status": "success", "saved_search": res}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/searches/{search_id}")
async def remove_saved_search(search_id: int):
    """Deletes a saved search profile."""
    try:
        deleted = delete_saved_search_query(search_id)
        if not deleted:
            raise HTTPException(status_code=404, detail="Saved search not found.")
        return {"status": "success", "deleted": True}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/reports/weekly")
async def get_weekly_reports(limit: int = Query(20, ge=1, le=100)):
    """Lists generated weekly market intelligence digests."""
    try:
        digests = list_weekly_digests(limit=limit)
        return {"status": "success", "digests": digests, "count": len(digests)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/reports/weekly/generate")
async def trigger_weekly_report(week_label: Optional[str] = None):
    """Triggers generation of an automated weekly market intelligence digest."""
    try:
        digest = generate_weekly_market_digest(week_label=week_label)
        return digest
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/reports/weekly/{digest_id}")
async def get_weekly_report_by_id(digest_id: int):
    """Fetches a specific weekly market intelligence digest by ID."""
    digest = get_weekly_digest(digest_id)
    if not digest:
        raise HTTPException(status_code=404, detail="Weekly digest not found.")
    return {"status": "success", "digest": digest}


@router.get("/international/formats")
async def get_international_formats():
    """Returns technical and pricing specifications for regional comic archetypes."""
    return {"status": "success", "formats": REGIONAL_FORMAT_SPECS}


@router.post("/international/evaluate")
async def evaluate_international_property(payload: InternationalEvalInput):
    """
    Evaluates cross-market licensing arbitrage, translation/adaptation economics,
    and market feasibility of publishing a foreign comic property in a target market.
    """
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        res = evaluate_cross_market_opportunity(
            title=data.get("title", ""),
            source_region=data.get("source_region", "japan"),
            target_region=data.get("target_region", "us"),
            source_format=data.get("source_format", "tankobon"),
            domestic_price=data.get("domestic_price"),
            domestic_units_sold=int(data.get("domestic_units_sold", 25000)),
            genre=data.get("genre", "Fantasy Romance")
        )
        return res
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

