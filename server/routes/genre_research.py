"""
Genre Research & Reverse-Engineering REST Routes (server/routes/genre_research.py)
"""
from fastapi import APIRouter, Query
from genre_analytics import analyze_genre_research, GENRE_PRESETS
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
