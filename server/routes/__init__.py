"""
Aggregates all modular route blueprints for Comic Bestseller Radar.
"""
from server.routes.radar import router as radar_router
from server.routes.asin_lab import router as asin_lab_router
from server.routes.creators import router as creators_router
from server.routes.publishers import router as publishers_router
from server.routes.blueprints import router as blueprints_router
from server.routes.catalog import router as catalog_router
from server.routes.snapshots import router as snapshots_router
from server.routes.genre_research import router as genre_research_router
from server.routes.industry_news import router as industry_news_router
from server.routes.distiller import router as distiller_router
from server.routes.trope_dictionary import router as trope_dictionary_router
from server.routes.movers import router as movers_router
from server.routes.concept_forge import router as concept_forge_router
from server.routes.series_bible import router as series_bible_router
from server.routes.decision_intelligence import router as decision_intelligence_router
from server.routes.creative_assets import router as creative_assets_router
from server.routes.manga_profile import router as manga_profile_router

__all__ = [
    "radar_router",
    "asin_lab_router",
    "creators_router",
    "publishers_router",
    "blueprints_router",
    "catalog_router",
    "snapshots_router",
    "genre_research_router",
    "industry_news_router",
    "distiller_router",
    "trope_dictionary_router",
    "movers_router",
    "concept_forge_router",
    "series_bible_router",
    "decision_intelligence_router",
    "creative_assets_router",
    "manga_profile_router",
]
