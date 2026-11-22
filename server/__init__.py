"""
FastAPI Server & Modular REST API Package for Amazon Comic Bestseller Radar.
"""
import os
from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from core.config import CATEGORIES, DEFAULT_PARTNER_TAG, BASE_DIR
from db.database import init_db

from server.routes import (
    radar_router,
    asin_lab_router,
    creators_router,
    publishers_router,
    blueprints_router,
    catalog_router,
    snapshots_router,
    genre_research_router,
    industry_news_router,
    distiller_router,
    trope_dictionary_router,
    movers_router,
    concept_forge_router,
    series_bible_router,
    decision_intelligence_router,
    creative_assets_router,
    manga_profile_router
)
from server.routes.pipeline_routes import router as pipeline_router
from server.routes.production_routes import router as production_router
from server.routes.publishing_routes import router as publishing_router

from server.telemetry_logger import router as telemetry_router

# 1. Initialize SQLite Database
init_db()

# 2. Instantiate Main Application
app = FastAPI(title="Comic Bestseller Radar API", version="2.0.0")

# 3. Mount Static Files & Templates
app.mount("/static", StaticFiles(directory=os.path.join(BASE_DIR, "static")), name="static")
templates = Jinja2Templates(directory=os.path.join(BASE_DIR, "templates"))

# 4. Root Dashboard Route
@app.get("/", response_class=HTMLResponse)
async def serve_dashboard(request: Request):
    return templates.TemplateResponse("index.html", {
        "request": request,
        "categories": CATEGORIES,
        "default_partner_tag": DEFAULT_PARTNER_TAG
    })

# 5. Include Modular Routers
app.include_router(radar_router)
app.include_router(asin_lab_router)
app.include_router(creators_router)
app.include_router(publishers_router)
app.include_router(blueprints_router)
app.include_router(catalog_router)
app.include_router(snapshots_router)
app.include_router(genre_research_router)
app.include_router(industry_news_router)
app.include_router(distiller_router)
app.include_router(trope_dictionary_router)
app.include_router(movers_router)
app.include_router(concept_forge_router)
app.include_router(series_bible_router)
app.include_router(decision_intelligence_router)
app.include_router(creative_assets_router)
app.include_router(manga_profile_router)
app.include_router(pipeline_router)
app.include_router(production_router)
app.include_router(publishing_router)
app.include_router(telemetry_router)

__all__ = ["app"]
