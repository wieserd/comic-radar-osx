"""
Comic Radar OS - Publishing, Distribution & Feedback Loop API (server/routes/publishing_routes.py)
Implements Phase 5 of the COMIC OS Publishing Operating System Restructure.
Endpoints for:
1. Managing Stage 08 Publishing Packages (Metadata, 7 KDP Keywords, Pricing, Channels).
2. Recording Actual Launch Outcomes vs Forecast Models.
3. Closing the lifecycle loop: Feeding actual sales & reader feedback back into
   Stage 01 Market Intelligence & Hypothesis Lab.
"""
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from db.db_publishing import (
    save_publishing_package,
    get_publishing_package,
    save_launch_performance,
    get_launch_performance,
    list_launch_performances,
    trigger_feedback_loop_to_market_intel
)
from server.routes.radar import sanitize_for_json

router = APIRouter(prefix="/api/publishing", tags=["Publishing, Distribution & Feedback Loop"])


# ============================================================================
# Pydantic Request Models
# ============================================================================

class PublishingPackageRequest(BaseModel):
    package_id: Optional[str] = None
    project_slug: str = "rewrite-the-gallows"
    asin: Optional[str] = ""
    isbn: Optional[str] = ""
    publication_title: str = "Rewrite the Gallows: Vol 1"
    subtitle: Optional[str] = "A Dark Fantasy Manga"
    format: str = "Kindle eBook & Paperback"
    list_price: float = 12.99
    kdp_keywords: List[str] = Field(default_factory=list)
    categories: List[str] = Field(default_factory=list)
    distribution_channels: List[str] = Field(default_factory=lambda: ["Amazon KDP", "IngramSpark", "Webtoon"])
    launch_date: Optional[str] = ""
    status: Optional[str] = "Ready for Launch"


class LaunchPerformanceRequest(BaseModel):
    record_id: Optional[str] = None
    project_slug: str = "rewrite-the-gallows"
    package_id: Optional[str] = ""
    period_start: Optional[str] = ""
    period_end: Optional[str] = ""
    units_sold: int = 1500
    gross_revenue: float = 19485.0
    net_royalties: float = 7275.0
    peak_bsr: int = 420
    avg_review_rating: float = 4.6
    review_count: int = 84
    ad_spend: float = 1200.0
    acos_pct: float = 16.5
    reader_sentiment_notes: Optional[str] = "Exceptional reader retention on cliffhangers."
    recurring_reader_praise: Optional[str] = "Pacing, anti-heroine agency, rich worldbuilding."
    recurring_reader_complaints: Optional[str] = "Middle chapter fight sequence felt brief."
    forecast_units: int = 1200
    forecast_royalties: float = 5820.0
    list_price: float = 12.99
    asin: Optional[str] = ""


class FeedbackLoopRequest(BaseModel):
    project_slug: str
    performance_data: LaunchPerformanceRequest


# ============================================================================
# 1. Publishing Package Management
# ============================================================================

@router.get("/package/{slug}")
async def get_package_endpoint(slug: str):
    """Retrieves publishing package metadata and channels for a project."""
    pkg = get_publishing_package(slug)
    if not pkg:
        return sanitize_for_json({
            "success": False,
            "package": None,
            "message": f"No publishing package found for '{slug}'"
        })
    return sanitize_for_json({"success": True, "package": pkg})


@router.post("/package/save")
async def save_package_endpoint(req: PublishingPackageRequest):
    """Saves or updates a publishing package, marking Stage 08 keyword & launch deliverables."""
    saved = save_publishing_package(req.model_dump())
    return sanitize_for_json({
        "success": True,
        "package": saved,
        "message": f"Publishing package for '{saved.get('publication_title')}' saved successfully."
    })


# ============================================================================
# 2. Launch Performance & Feedback Loop
# ============================================================================

@router.get("/performance/{slug}")
async def get_performance_endpoint(slug: str):
    """Lists historical performance records and forecast variance for a project."""
    records = list_launch_performances(slug)
    return sanitize_for_json({"success": True, "records": records, "count": len(records)})


@router.post("/performance/save")
async def save_performance_endpoint(req: LaunchPerformanceRequest):
    """Records actual sales telemetry and calculates variance against forecast."""
    saved = save_launch_performance(req.model_dump())
    return sanitize_for_json({
        "success": True,
        "performance": saved,
        "message": f"Launch performance recorded: {saved.get('units_sold')} units sold."
    })


@router.post("/feedback-loop")
async def trigger_feedback_loop_endpoint(req: FeedbackLoopRequest):
    """
    Executes the Phase 5 Closed Feedback Loop:
    1. Records actual launch outcomes (units, royalties, reviews, forecast variance).
    2. Injects a calibrated Market Opportunity Report into Stage 01 Market Intelligence.
    3. Injects a retrospective post-mortem into Hypothesis & Model Lab.
    4. Marks Stage 08 deliverable 'performance_feedback' as complete, reaching 100% lifecycle.
    """
    result = trigger_feedback_loop_to_market_intel(
        slug=req.project_slug,
        performance_data=req.performance_data.model_dump()
    )
    return sanitize_for_json(result)
