"""
Macro Industry News REST Route (server/routes/industry_news.py)
Serves empirical macro trend intelligence across comic, manga, and graphic novel publishing.
"""
from fastapi import APIRouter
from engines.industry_news_analytics import get_macro_industry_telemetry
from server.utils import sanitize_for_json

router = APIRouter(tags=["Industry News"])

@router.get("/api/industry-news")
async def get_industry_news():
    """
    Returns complete 6-card macro industry telemetry without publisher search bias.
    """
    telemetry = get_macro_industry_telemetry()
    return sanitize_for_json(telemetry)
