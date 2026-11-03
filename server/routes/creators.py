"""
Creator Intelligence & Bestseller Creator Radar Routes
"""
from collections import defaultdict
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from core.config import CATEGORIES
from db import database
from db.database import get_latest_scan_items
from scrapers.scanner import VERIFIED_ASIN_REGISTRY
from engines.creator_analytics import analyze_creator_dossier
from engines.analytics import estimate_daily_sales
from server.models import CreatorFavoriteToggleRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Creators"])

@router.get("/api/creators")
async def get_creators_endpoint(query: str = "", role: str = "ALL"):
    """
    Aggregates authors, script writers, and visual artists across active bestseller scans in SQLite.
    Returns disaggregated creator profiles with role classification (Writer vs Artist vs Solo Auteur)
    and frequent collaborator tracking.
    """
    creators_map = defaultdict(lambda: {"titles": [], "asins": set(), "roles": set(), "collaborators": set()})

    # Pre-seed verified benchmark duos if database is clean
    for asin, v in VERIFIED_ASIN_REGISTRY.items():
        w = v.get("writer") or v.get("author")
        a = v.get("artist") or v.get("author")
        t_obj = {
            "asin": asin,
            "title": v.get("title"),
            "author": v.get("author"),
            "rank": v.get("bsr_rank", 50),
            "price": v.get("price", 14.99),
            "rating": v.get("rating", 4.8),
            "reviews_count": v.get("reviews_count", 500),
            "image_url": v.get("cover_url", ""),
            "format": v.get("format", "Paperback")
        }
        if w and a and w.lower() != a.lower():
            # Writer record
            creators_map[w]["asins"].add(asin)
            creators_map[w]["titles"].append({**t_obj, "role_on_title": "Writer"})
            creators_map[w]["roles"].add("Writer")
            creators_map[w]["collaborators"].add(f"{a} (Artist)")
            # Artist record
            creators_map[a]["asins"].add(asin)
            creators_map[a]["titles"].append({**t_obj, "role_on_title": "Artist"})
            creators_map[a]["roles"].add("Artist")
            creators_map[a]["collaborators"].add(f"{w} (Writer)")
        else:
            single = v.get("author")
            creators_map[single]["asins"].add(asin)
            creators_map[single]["titles"].append({**t_obj, "role_on_title": "Solo Auteur"})
            creators_map[single]["roles"].add("Solo Auteur")

    # Aggregate scanned items from database
    for cat_key in CATEGORIES.keys():
        res = get_latest_scan_items(cat_key)
        if res:
            _, items = res
            for it in items:
                author_str = it.get("author")
                asin = it.get("asin")
                if not author_str or author_str in ("Unknown", "Unbekannt", "") or not asin:
                    continue

                if "," in author_str and not any(k in author_str.lower() for k in ["arai", "toriyama", "oda"]):
                    parts = [p.strip() for p in author_str.split(",") if p.strip()]
                    if len(parts) >= 2:
                        w, a = parts[0], parts[1]
                        if asin not in creators_map[w]["asins"]:
                            creators_map[w]["asins"].add(asin)
                            creators_map[w]["titles"].append({**it, "role_on_title": "Writer"})
                            creators_map[w]["roles"].add("Writer")
                            creators_map[w]["collaborators"].add(f"{a} (Artist)")
                        if asin not in creators_map[a]["asins"]:
                            creators_map[a]["asins"].add(asin)
                            creators_map[a]["titles"].append({**it, "role_on_title": "Artist"})
                            creators_map[a]["roles"].add("Artist")
                            creators_map[a]["collaborators"].add(f"{w} (Writer)")
                        continue

                # Single creator / Solo Auteur
                if asin not in creators_map[author_str]["asins"]:
                    creators_map[author_str]["asins"].add(asin)
                    creators_map[author_str]["titles"].append({**it, "role_on_title": "Solo Auteur"})
                    creators_map[author_str]["roles"].add("Solo Auteur")

    q = query.strip().lower()
    target_role = role.strip().upper()
    ranked_creators = []

    for creator_name, data in creators_map.items():
        if q and q not in creator_name.lower():
            continue

        roles_list = list(data["roles"])
        primary_role = "Solo Auteur"
        if "Writer" in roles_list and "Artist" in roles_list:
            primary_role = "Writer & Artist"
        elif "Writer" in roles_list:
            primary_role = "Writer"
        elif "Artist" in roles_list:
            primary_role = "Artist"

        if target_role != "ALL":
            if target_role == "WRITER" and "Writer" not in primary_role:
                continue
            elif target_role == "ARTIST" and "Artist" not in primary_role:
                continue
            elif target_role == "SOLO_AUTEUR" and primary_role != "Solo Auteur":
                continue

        books = data["titles"]
        peak_rank = min((b.get("rank", 999) for b in books if isinstance(b.get("rank"), (int, float))), default=99)
        tot_daily_sales = sum((estimate_daily_sales(b.get("rank", 50)) for b in books if isinstance(b.get("rank"), (int, float))))
        avg_price = 14.50
        est_monthly_royalty = round(tot_daily_sales * avg_price * 0.15 * 30, 2)

        sorted_books = sorted(books, key=lambda x: x.get("rank", 999) if isinstance(x.get("rank"), (int, float)) else 999)

        ranked_creators.append({
            "author": creator_name,
            "primary_role": primary_role,
            "roles": roles_list,
            "collaborators": sorted(list(data["collaborators"])),
            "title_count": len(books),
            "peak_rank": peak_rank,
            "est_daily_sales": tot_daily_sales,
            "est_monthly_royalty": est_monthly_royalty,
            "books": sorted_books
        })

    # Sort by title count desc, then peak rank asc
    ranked_creators.sort(key=lambda x: (x["title_count"], -x["peak_rank"]), reverse=True)

    return sanitize_for_json({
        "success": True,
        "total_creators": len(ranked_creators),
        "creators": ranked_creators
    })

@router.get("/api/creator-dossier")
async def get_creator_dossier_endpoint(name: str = Query("Akira Toriyama")):
    dossier = analyze_creator_dossier(name)
    return sanitize_for_json({
        "success": True,
        "dossier": dossier
    })

@router.get("/api/creators/favorites")
async def get_creator_favorites_endpoint():
    favorites = database.get_favorite_creators()
    return sanitize_for_json({
        "success": True,
        "favorites": favorites,
        "favorite_names": [f["name"] for f in favorites]
    })

@router.post("/api/creators/favorites/toggle")
async def toggle_creator_favorite_endpoint(req: CreatorFavoriteToggleRequest):
    if not req.name or not req.name.strip():
        return JSONResponse(status_code=400, content={"success": False, "error": "Creator name required."})
    result = database.toggle_favorite_creator(req.name.strip(), req.primary_role or "Creator", req.publisher or "")
    return sanitize_for_json({
        "success": True,
        "name": result["name"],
        "is_starred": result["is_starred"]
    })
