"""
Publisher Intelligence & Bestseller Publisher Radar Routes
"""
from fastapi import APIRouter, Query
from fastapi.responses import JSONResponse

from db import database
from engines.publisher_analytics import build_publisher_dossier, get_bestseller_publishers_radar
from server.models import PublisherFavoriteToggleRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Publishers"])

@router.get("/api/publishers")
async def get_publishers_endpoint(query: str = "", segment: str = "ALL"):
    radar = get_bestseller_publishers_radar(query=query, segment=segment)
    return sanitize_for_json({
        "success": True,
        "total_publishers": len(radar),
        "publishers": radar
    })

@router.get("/api/publisher-dossier")
async def get_publisher_dossier_endpoint(name: str = Query("VIZ Media")):
    dossier = build_publisher_dossier(name)
    return sanitize_for_json({
        "success": True,
        "dossier": dossier
    })

@router.get("/api/publishers/favorites")
async def get_publisher_favorites_endpoint():
    favorites = database.get_favorite_publishers()
    return sanitize_for_json({
        "success": True,
        "favorites": favorites,
        "favorite_names": [f["name"] for f in favorites]
    })

@router.post("/api/publishers/favorites/toggle")
async def toggle_publisher_favorite_endpoint(req: PublisherFavoriteToggleRequest):
    if not req.name or not req.name.strip():
        return JSONResponse(status_code=400, content={"success": False, "error": "Publisher name required."})
    result = database.toggle_favorite_publisher(req.name.strip(), req.category or "Comic", req.tier or "Major")
    return sanitize_for_json({
        "success": True,
        "name": result["name"],
        "is_starred": result["is_starred"]
    })
