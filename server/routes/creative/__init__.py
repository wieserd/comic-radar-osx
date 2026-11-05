"""
Comic Radar OS - Creative Assets Package
server/routes/creative/__init__.py
"""

from fastapi import APIRouter
from server.routes.creative.screentones import router as screentones_router
from server.routes.creative.custom_svg import router as custom_svg_router
from server.routes.creative.backgrounds import router as backgrounds_router
from server.routes.creative.search import router as search_router

router = APIRouter(prefix="/api/creative-assets", tags=["Creative Assets"])
router.include_router(screentones_router)
router.include_router(custom_svg_router)
router.include_router(backgrounds_router)
router.include_router(search_router)

__all__ = ["router", "screentones_router", "custom_svg_router", "backgrounds_router", "search_router"]
