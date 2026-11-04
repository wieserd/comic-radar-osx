"""
Unit tests for Personal Radar & Opportunity Alerts Engine (engines/opportunity_alerts_engine.py)
"""
import pytest
from datetime import datetime, timezone, timedelta
from db.db_historical_warehouse import (
    init_historical_warehouse_tables,
    record_bsr_snapshot
)
from engines.opportunity_alerts_engine import (
    evaluate_title_alert,
    evaluate_microgenre_alert,
    generate_consolidated_opportunity_inbox
)


@pytest.fixture(autouse=True)
def setup_db():
    init_historical_warehouse_tables()


def test_evaluate_title_surge_alert():
    asin = "ALERTTITLE01"
    now = datetime.now(timezone.utc)
    t_past = (now - timedelta(days=7)).isoformat()
    t_now = now.isoformat()

    # Title surges from rank 3000 to rank 800 (+2200 improvement)
    record_bsr_snapshot(asin, 3000, captured_at=t_past)
    record_bsr_snapshot(asin, 800, captured_at=t_now)

    alert = evaluate_title_alert(asin=asin, title="Breakout Manga Vol 1", surge_threshold_rank_gain=150)
    assert alert is not None
    assert alert["alert_type"] == "title_surge"
    assert alert["priority"] == "high"
    assert "Surge Detected" in alert["headline"]


def test_evaluate_microgenre_alert():
    alert = evaluate_microgenre_alert(
        genre_name="Regency Romance Webtoon",
        opportunity_score=82.5,
        saturation_tier="high_opportunity"
    )
    assert alert is not None
    assert alert["alert_type"] == "blue_ocean_opportunity"
    assert alert["priority"] == "critical"


def test_generate_consolidated_opportunity_inbox():
    tracked = [{"asin": "ALERTTITLE01", "title": "Breakout Manga"}]
    genres = [{
        "genre_name": "Cozy Fantasy GN",
        "opportunity_score": 78.0,
        "saturation": {"viability_tier": "high_opportunity"}
    }]

    inbox = generate_consolidated_opportunity_inbox(tracked_titles=tracked, genre_opportunities=genres)
    assert inbox["total_active_alerts"] >= 2
    assert inbox["inbox_items"][0]["priority"] == "critical"  # critical ordered before high
