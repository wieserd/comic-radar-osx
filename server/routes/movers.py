"""
Comic Radar OS - Movers & Shakers Telemetry Routes
Endpoints for consecutive scan velocity, top climbers, and new chart entrants.
"""
from fastapi import APIRouter, Query, BackgroundTasks
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional

from core.config import CATEGORIES
from db.db_telemetry import save_scan
from scrapers.scanner import scrape_category
from engines.velocity_engine import compute_movers_and_shakers, get_category_scans_summary
from server.utils import sanitize_for_json

router = APIRouter(tags=["Movers & Shakers"])

class MoversScanRequest(BaseModel):
    category: str = "comics_main"
    partner_tag: Optional[str] = ""

@router.get("/api/movers-shakers")
async def get_movers_and_shakers_endpoint(category: str = Query("comics_main")):
    """Retrieves computed rank velocity, top climbers, new entrants, and evergreen anchors."""
    data = compute_movers_and_shakers(category)
    return sanitize_for_json({"success": True, "data": data})

@router.get("/api/movers-shakers/scans")
async def get_movers_scans_endpoint(category: str = Query("comics_main")):
    """Returns chronological scan timestamps for historical interval comparison."""
    scans = get_category_scans_summary(category)
    return sanitize_for_json({"success": True, "scans": scans})

@router.post("/api/movers-shakers/scan")
async def trigger_movers_scan_endpoint(req: MoversScanRequest):
    """
    Triggers an immediate live category scan to capture a new snapshot in live_telemetry.db
    and compute fresh velocity deltas.
    """
    cat_key = req.category if req.category in CATEGORIES else "comics_main"
    cat_info = CATEGORIES.get(cat_key, CATEGORIES["comics_main"])
    
    # Scrape category items (pages 1 to 6)
    items = scrape_category(cat_key, partner_tag=req.partner_tag or "", max_pages=6)
    if not items:
        return JSONResponse(status_code=500, content={"success": False, "error": "Could not extract category items from Amazon."})
        
    # Persist as new timestamped scan in live_telemetry.db
    scan_id = save_scan(cat_key, cat_info["name"], items)
    
    # Compute fresh velocity metrics
    data = compute_movers_and_shakers(cat_key)
    return sanitize_for_json({"success": True, "scan_id": scan_id, "data": data})
