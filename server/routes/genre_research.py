"""
Genre Research & Reverse-Engineering REST Routes (server/routes/genre_research.py)
"""
from fastapi import APIRouter, Query
from engines.genre_analytics import analyze_genre_research, GENRE_PRESETS
from server.utils import sanitize_for_json

router = APIRouter(tags=["Genre Research"])

@router.get("/api/genre-research")
async def get_genre_research(genre: str = Query("shonen_battle"), q: str = Query(None)):
    """
    Returns full 6-card forensic reverse-engineering telemetry for the requested genre.
    """
    result = analyze_genre_research(genre_key=genre, custom_query=q)
    return sanitize_for_json(result)

@router.get("/api/genre-presets")
async def get_genre_presets():
    """
    Returns available quick genre presets for UI launchpads.
    """
    presets = [
        {"key": k, "name": v["name"], "category_affinity": v.get("category_affinity")}
        for k, v in GENRE_PRESETS.items()
    ]
    return sanitize_for_json({"success": True, "presets": presets})

@router.get("/api/tropes")
async def get_tropes_endpoint(category: str = Query(None)):
    """
    Returns narrative trope taxonomy and search psychologies from knowledge_tropes.db.
    """
    from db.database import get_all_tropes_knowledge
    tropes = get_all_tropes_knowledge(category=category)
    return sanitize_for_json({
        "success": True,
        "total": len(tropes),
        "tropes": tropes
    })
