"""
Concept Blueprints & Permanent Idea Vault Routes
"""
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from db.database import (
    archive_blueprints,
    get_archived_blueprints,
    toggle_blueprint_favorite,
    get_latest_scan_items
)
from scrapers.scanner import scrape_asin_product
from engines.analytics import (
    estimate_daily_sales,
    analyze_asin_intelligence
)
from server.models import (
    ComicStrategyRequest,
    FavoriteBlueprintRequest,
    ArchiveBlueprintRequest
)
from server.utils import sanitize_for_json

router = APIRouter(tags=["Blueprints"])

@router.get("/api/blueprints")
async def get_blueprints_endpoint(
    category: str = Query(None),
    favorites_only: bool = Query(False),
    search: str = Query(None)
):
    bps = get_archived_blueprints(category_key=category, favorites_only=favorites_only, search=search)
    return sanitize_for_json({
        "success": True,
        "total_count": len(bps),
        "blueprints": bps
    })

@router.post("/api/blueprints/favorite")
async def favorite_blueprint_endpoint(req: FavoriteBlueprintRequest):
    new_fav = toggle_blueprint_favorite(req.id)
    return {"success": True, "id": req.id, "is_favorite": new_fav}

@router.post("/api/blueprints/archive")
async def archive_custom_blueprint_endpoint(req: ArchiveBlueprintRequest):
    saved_count = archive_blueprints(req.category_key, req.blueprints)
    return {"success": True, "saved_count": saved_count}

@router.post("/api/blueprints/from-asin")
async def generate_concept_from_asin_endpoint(req: ComicStrategyRequest):
    asin = req.asin.strip().upper()
    if not asin:
        return JSONResponse(status_code=400, content={"success": False, "error": "ASIN is required."})

    intel = req.intel
    if not intel or not intel.get("product"):
        result = scrape_asin_product(asin, partner_tag=req.partner_tag, stealth_fallback=True)
        if not result.get("success"):
            return JSONResponse(status_code=404, content={"success": False, "error": f"Could not analyze ASIN {asin}."})
        _, db_items = get_latest_scan_items("comics_main")
        intel = analyze_asin_intelligence(result, db_items)

    p = intel.get("product", {})
    tropes = intel.get("story_tropes", [])
    t1 = tropes[0]["trope"] if tropes else "Viral Character Hook"
    t2 = tropes[1]["trope"] if len(tropes) > 1 else "High-Stakes Conflict"
    price = float(p.get("price") or 14.99)
    rank = int(p.get("bsr_rank") or 50)
    est_sales = estimate_daily_sales(rank)
    format_str = p.get("format", "Paperback")
    net_royalty = round((price * 0.60) - 3.85, 2) if price > 5 else 2.50
    monthly_profit = round(est_sales * net_royalty * 30)

    bp = {
        "badge": "ASIN COUNTER-ENGINEERED COMP",
        "title": f"The '{t1} & {t2}' Breakout Concept (Comp: {p.get('title', '')[:30]})",
        "premise": f"High-concept narrative combining the reader appeal of **{t1}** with **{t2}**. Specifically counter-engineered to capture audience demand from {p.get('author', 'the bestseller')} ({p.get('title', '')[:35]}).",
        "format": f"{format_str} (6\" x 9\"), 160 Pages",
        "price": f"${price:.2f}",
        "est_royalty": f"${net_royalty:.2f} Net Royalty / Copy",
        "target_velocity": f"Rank {rank} (~{est_sales} copies/day • ~${monthly_profit:,}/mo)",
        "strategy": f"Deploy on Webtoon/Instagram first, then launch physical Volume 1 on Amazon KDP targeting fans searching for {p.get('title', '')[:30]}."
    }

    archive_blueprints("asin_concepts", [bp])
    return sanitize_for_json({"success": True, "blueprint": bp})
