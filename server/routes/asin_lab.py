"""
ASIN Forensic Intelligence & Reverse-Engineering Lab Routes
"""
from fastapi import APIRouter
from fastapi.responses import JSONResponse

from db.database import get_latest_scan_items, find_creator_items, get_series_with_volumes
from scrapers.scanner import scrape_asin_product, scout_series_volumes
from engines.analytics import (
    detect_publisher_category,
    calculate_kdp_royalty,
    analyze_asin_intelligence
)
from server.models import (
    KDPCalculateRequest,
    AsinAnalyzeRequest,
    ComicStrategyRequest
)
from server.utils import sanitize_for_json
from core.isbn import resolve_comic_identifier, format_isbn13

router = APIRouter(tags=["ASIN Lab"])

@router.get("/api/top-asins")
async def get_top_asins():
    """
    Returns Top 3 unique ASINs across major categories (Comics, Manga, Indie Comps)
    for 1-click launchpad analysis in the ASIN Lab.
    """
    groups = []
    
    # 1. Top Comics
    comics_data = get_latest_scan_items("comics_main")
    comics_items = []
    if comics_data:
        _, items = comics_data
        seen = set()
        for it in sorted(items, key=lambda x: x.get("rank") if isinstance(x.get("rank"), (int, float)) else 999):
            asin = it.get("asin")
            if asin and asin not in seen:
                seen.add(asin)
                comics_items.append({
                    "asin": str(asin),
                    "rank": f"#{it.get('rank', len(comics_items)+1)}",
                    "title": it.get("title", "Comic Title"),
                    "author": it.get("author", "Creator"),
                    "image_url": it.get("image_url", ""),
                    "format": it.get("format", "Graphic Novel")
                })
                if len(comics_items) == 3:
                    break
    groups.append({
        "id": "comics_main",
        "name": "Top 3 Comics",
        "badge": "BESTSELLERS",
        "items": comics_items
    })

    # 2. Top Manga
    manga_data = get_latest_scan_items("manga")
    manga_items = []
    if manga_data:
        _, items = manga_data
        seen = set()
        for it in sorted(items, key=lambda x: x.get("rank") if isinstance(x.get("rank"), (int, float)) else 999):
            asin = it.get("asin")
            if asin and asin not in seen:
                seen.add(asin)
                manga_items.append({
                    "asin": str(asin),
                    "rank": f"#{it.get('rank', len(manga_items)+1)}",
                    "title": it.get("title", "Manga Title"),
                    "author": it.get("author", "Mangaka"),
                    "image_url": it.get("image_url", ""),
                    "format": it.get("format", "Paperback")
                })
                if len(manga_items) == 3:
                    break
    groups.append({
        "id": "manga",
        "name": "Top 3 Manga",
        "badge": "BESTSELLERS",
        "items": manga_items
    })

    # 3. Top Indie / Creator-Owned Comic Bestsellers
    indie_items = []
    if comics_data:
        _, items = comics_data
        seen = set()
        for it in sorted(items, key=lambda x: x.get("rank") if isinstance(x.get("rank"), (int, float)) else 999):
            asin = it.get("asin")
            if asin and asin not in seen:
                pub_cat = detect_publisher_category(it.get("title", ""), it.get("author", ""))
                if "Indie" in pub_cat:
                    seen.add(asin)
                    indie_items.append({
                        "asin": str(asin),
                        "rank": f"#{it.get('rank', len(indie_items)+1)}",
                        "title": it.get("title", ""),
                        "author": it.get("author", "Independent Creator"),
                        "image_url": it.get("image_url", ""),
                        "format": it.get("format", "Graphic Novel")
                    })
                    if len(indie_items) == 3:
                        break
    if not indie_items:
        indie_items = [
            {
                "asin": "1638493650",
                "rank": "#3",
                "title": "Dungeon Crawler Carl, Vol. 1 (Graphic Novel)",
                "author": "Matt Dinniman",
                "image_url": "https://images-na.ssl-images-amazon.com/images/I/81lstEFOeZL._AC_UL300_SR300,200_.jpg",
                "format": "Graphic Novel"
            },
            {
                "asin": "0380807343",
                "rank": "#4",
                "title": "Coraline (Graphic Novel)",
                "author": "Neil Gaiman",
                "image_url": "https://images-na.ssl-images-amazon.com/images/I/81P2h0X-nVL._AC_UL300_SR300,200_.jpg",
                "format": "Paperback"
            },
            {
                "asin": "1401207529",
                "rank": "Evergreen",
                "title": "Watchmen (Graphic Novel)",
                "author": "Alan Moore & Dave Gibbons",
                "image_url": "https://images-na.ssl-images-amazon.com/images/I/71Zt97qJ-4L._AC_UL300_SR300,200_.jpg",
                "format": "Graphic Novel"
            }
        ]

    groups.append({
        "id": "indie_comps",
        "name": "Top Indie Graphic Novels",
        "badge": "CREATOR-OWNED",
        "items": indie_items
    })

    return sanitize_for_json({"success": True, "groups": groups})

@router.post("/api/kdp-calculate")
async def calculate_kdp(req: KDPCalculateRequest):
    return calculate_kdp_royalty(
        list_price=req.list_price,
        page_count=req.page_count,
        color_mode=req.color_mode,
        binding=req.binding
    )

@router.post("/api/asin-analyze")
async def analyze_asin_endpoint(req: AsinAnalyzeRequest):
    # Pre-search ISBN & ASIN mathematical validation & translation
    parsed_id = resolve_comic_identifier(req.asin)
    if not parsed_id["valid"]:
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": parsed_id.get("error") or "Invalid ASIN or ISBN provided.",
                "details": parsed_id
            }
        )

    target_asin = parsed_id["target_asin"]
    result = scrape_asin_product(target_asin, partner_tag=req.partner_tag, stealth_fallback=req.stealth_fallback)
    
    # Fallback to full ISBN-13 search if direct ASIN was not found and query was ISBN-13
    if not result.get("success") and parsed_id.get("isbn13") and parsed_id["isbn13"] != target_asin:
        result = scrape_asin_product(parsed_id["isbn13"], partner_tag=req.partner_tag, stealth_fallback=True)

    if not result.get("success"):
        return JSONResponse(status_code=404, content=result)
    
    author = result.get("author", "")
    author_items = find_creator_items(author) if author else []
    _, comics_items = get_latest_scan_items("comics_main")
    _, manga_items = get_latest_scan_items("manga")
    combined_items = (comics_items or []) + (manga_items or []) + (author_items or [])

    # Active Amazon Series & Volume Scout
    series_title = result.get("series_title", "")
    series_data = None
    if series_title:
        series_data = scout_series_volumes(
            series_title=series_title,
            author=author,
            current_asin=target_asin,
            current_vol_data=result
        )

    intelligence = analyze_asin_intelligence(result, combined_items, series_telemetry=series_data)
    if series_data:
        intelligence["series_telemetry"] = series_data

    # Dual Identifier Resolution
    intelligence["asin"] = target_asin
    resolved_isbn10 = parsed_id.get("isbn10") or result.get("isbn10") or (target_asin if len(target_asin) == 10 and target_asin[:9].isdigit() else None)
    resolved_isbn13 = parsed_id.get("isbn13") or result.get("isbn13")
    intelligence["isbn10"] = resolved_isbn10
    intelligence["isbn13"] = resolved_isbn13
    intelligence["isbn13_formatted"] = parsed_id.get("isbn13_formatted") or (format_isbn13(resolved_isbn13) if resolved_isbn13 else None)
    intelligence["identifier_type"] = parsed_id.get("type", "ASIN")

    # Grow the Trope Dictionary: link this ASIN to its tropes, register unknown tropes as 'discovered'
    try:
        from tropes.trope_dictionary import harvest_tropes_from_asin
        harvest = harvest_tropes_from_asin(intelligence)
        slug_by_index = harvest.get("linked", [])
        for i, tr in enumerate(intelligence.get("story_tropes") or []):
            if i < len(slug_by_index):
                tr["dictionary_slug"] = slug_by_index[i]
    except Exception:
        pass

    return sanitize_for_json({"success": True, "data": intelligence})

@router.get("/api/series/{series_slug}")
async def get_series_detail_endpoint(series_slug: str):
    series = get_series_with_volumes(series_slug)
    if not series:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series '{series_slug}' not found."})
    return sanitize_for_json({"success": True, "series": series})

@router.post("/api/comic-strategy")
async def build_comic_strategy_endpoint(req: ComicStrategyRequest):
    asin = req.asin.strip().upper()
    if not asin:
        return JSONResponse(status_code=400, content={"success": False, "error": "ASIN is required."})

    intel = req.intel
    if not intel or not intel.get("product"):
        result = scrape_asin_product(asin, partner_tag=req.partner_tag, stealth_fallback=True)
        if not result.get("success"):
            return JSONResponse(status_code=404, content={"success": False, "error": f"Could not analyze ASIN {asin}."})
        author = result.get("author", "")
        author_items = find_creator_items(author) if author else []
        _, comics_items = get_latest_scan_items("comics_main")
        _, manga_items = get_latest_scan_items("manga")
        combined_items = (comics_items or []) + (manga_items or []) + (author_items or [])
        series_title = result.get("series_title", "")
        series_data = scout_series_volumes(series_title, author, asin, result) if series_title else None
        intel = analyze_asin_intelligence(result, combined_items, series_telemetry=series_data)

    from engines.strategy_engine import generate_complete_comic_strategy
    strategy = generate_complete_comic_strategy(intel, asin_override=asin)
    return sanitize_for_json({"success": True, "strategy": strategy})
