"""
Concept Blueprints & Permanent Idea Vault Routes
"""
import uuid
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
    ArchiveBlueprintRequest,
    MatrixGenerateRequest
)
from server.utils import sanitize_for_json

router = APIRouter(tags=["Blueprints"])

@router.get("/api/blueprints")
async def get_blueprints_endpoint(
    category: str = Query(None),
    favorites_only: bool = Query(False),
    search: str = Query(None),
    tag: str = Query(None)
):
    bps = get_archived_blueprints(category_key=category, favorites_only=favorites_only, search=search, tag=tag)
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

@router.post("/api/blueprints/matrix-generate")
async def matrix_generate_blueprints_endpoint(req: MatrixGenerateRequest):
    prots = [p.strip() for p in req.protagonists if p.strip()]
    incs = [i.strip() for i in req.incidents if i.strip()]
    twists = [t.strip() for t in req.twists if t.strip()]

    if not prots or not incs or not twists:
        return JSONResponse(
            status_code=400,
            content={"success": False, "error": "Please provide at least one protagonist, one catalyst/incident, and one twist."}
        )

    title_verbs = [
        "Awakening", "Chronicles", "Protocol", "Legacy", "Ascendance", "Vow", "Reckoning", "Genesis",
        "Incursion", "Syndicate", "Eclipse", "Vanguard", "Omen", "Sanctum", "Threshold", "Mirage",
        "Retribution", "Paradox", "Dominion", "Resurgence", "Requiem", "Covenant", "Frontier", "Odyssey"
    ]
    first_tag = req.tags.split(";")[0].strip() if req.tags else "Sector"
    batch_tag = uuid.uuid4().hex[:4].upper()
    
    generated = []
    idx = 1
    for p_line in prots:
        p_name, p_desc = p_line, ""
        for sep in [" - ", ": ", ", "]:
            if sep in p_line:
                parts = p_line.split(sep, 1)
                p_name, p_desc = parts[0].strip(), parts[1].strip()
                break
        if not p_desc:
            words = p_line.split()
            p_name = words[0] if words else "Protagonist"
            p_desc = p_line

        for inc_line in incs:
            inc_act, inc_out = inc_line, "triggers an escalating conflict"
            for sep in [" - ", " ➔ ", " -> "]:
                if sep in inc_line:
                    parts = inc_line.split(sep, 1)
                    inc_act, inc_out = parts[0].strip(), parts[1].strip()
                    break

            for tw_line in twists:
                v = title_verbs[(idx - 1) % len(title_verbs)]
                mod = idx % 4
                if mod == 0:
                    title = f"{p_name}'s {v}: {first_tag} (Vol. 1 #{idx:02d} [{batch_tag}])"
                elif mod == 1:
                    title = f"The {v} Protocol: {p_name}'s Path (Vol. 1 #{idx:02d} [{batch_tag}])"
                elif mod == 2:
                    title = f"{first_tag}: {p_name} & The {v} (Vol. 1 #{idx:02d} [{batch_tag}])"
                else:
                    title = f"{p_name}: {v} of Destiny (Vol. 1 #{idx:02d} [{batch_tag}])"

                premise = (
                    f"**Premise:** {p_name}, {p_desc}, unexpectedly {inc_act}. "
                    f"This action {inc_out}, plunging them into a desperate battle for survival.\n\n"
                    f"**Narrative Hook & Twist:** {tw_line}"
                )

                notes_parts = []
                if req.tags:
                    notes_parts.append(req.tags)
                notes_parts.append(f"Protagonist: {p_name}")
                notes_str = "; ".join(notes_parts)

                bp = {
                    "category_key": req.category_key,
                    "title": title,
                    "badge": req.badge or "PERMUTATION MATRIX",
                    "premise": premise,
                    "format": req.format_name,
                    "price": req.price,
                    "est_royalty": req.est_royalty,
                    "target_velocity": req.target_velocity,
                    "strategy": req.strategy,
                    "notes": notes_str
                }
                generated.append(bp)
                idx += 1

    saved_count = 0
    if req.save_to_vault:
        saved_count = archive_blueprints(req.category_key, generated)

    return sanitize_for_json({
        "success": True,
        "total_generated": len(generated),
        "saved_count": saved_count,
        "samples": generated[:3]
    })
