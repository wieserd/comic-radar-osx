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
