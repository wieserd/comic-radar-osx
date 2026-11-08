"""
Unit and Integration Tests for Sprint 1 Deliverables
tests/test_sprint1_features.py

Tests:
1. Competitor Release Calendar & Gap Engine
2. Saved Search Queries & Telemetry Filters
3. Automated Weekly Intelligence Reports & Storage
4. Multi-Region Market Intelligence, FX Normalization & Licensing Arbitrage
5. REST API Endpoints via FastAPI TestClient
"""

import pytest
import uuid
import sqlite3
from fastapi.testclient import TestClient

from server import app
from engines.competitor_calendar_engine import (
    build_competitor_release_calendar,
    get_competitor_releases
)
from db.db_workspace import (
    save_search_query,
    list_saved_search_queries,
    get_saved_search_query,
    delete_saved_search_query,
    save_weekly_digest,
    list_weekly_digests,
    get_weekly_digest
)
from engines.scheduled_reports import (
    generate_weekly_market_digest
)
from engines.international_market_engine import (
    convert_currency,
    get_regional_format,
    evaluate_cross_market_opportunity,
    REGIONAL_FORMAT_SPECS
)


@pytest.fixture(scope="module")
def client():
    return TestClient(app)


# ---------------- 1. COMPETITOR RELEASE CALENDAR ----------------

def test_competitor_release_calendar_structure():
    calendar = build_competitor_release_calendar(target_genre="Comics & Graphic Novels")
    assert calendar["status"] == "success"
    assert "timeline" in calendar
    assert "release_gap_opportunities" in calendar
    assert "publisher_market_share" in calendar
    assert "format_distribution" in calendar
    assert isinstance(calendar["timeline"], list)


def test_competitor_releases_parsing():
    releases = get_competitor_releases()
    assert isinstance(releases, list)
    if releases:
        first = releases[0]
        assert "asin" in first
        assert "month_bin" in first
        assert "status" in first
        assert first["status"] in ("RELEASED", "SCHEDULED", "PREORDER")


# ---------------- 2. SAVED SEARCH QUERIES ----------------

def test_saved_search_lifecycle():
    unique_name = f"Dark Fantasy Romance {uuid.uuid4().hex[:6]}"
    payload = {
        "name": unique_name,
        "query_text": "dark fantasy romance enemies to lovers",
        "category_key": "comics_manga",
        "min_rank": 50,
        "max_rank": 3500,
        "min_price": 9.99,
        "max_price": 24.99,
        "trope_filter": "enemies-to-lovers,forced-proximity",
        "format_filter": "Paperback",
        "sort_by": "rank_asc",
        "notes": "Target comps for Imprint Project A"
    }

    # Save
    res = save_search_query(payload)
    assert res["id"] is not None
    search_id = res["id"]

    # Retrieve
    retrieved = get_saved_search_query(search_id)
    assert retrieved is not None
    assert retrieved["name"] == unique_name
    assert retrieved["query_text"] == payload["query_text"]
    assert retrieved["min_rank"] == 50
    assert retrieved["max_rank"] == 3500

    # List
    all_searches = list_saved_search_queries()
    assert any(s["id"] == search_id for s in all_searches)

    # Delete
    deleted = delete_saved_search_query(search_id)
    assert deleted is True
    assert get_saved_search_query(search_id) is None


# ---------------- 3. WEEKLY INTELLIGENCE REPORTS ----------------

def test_weekly_digest_generation_and_storage():
    test_week = f"TEST-W{uuid.uuid4().hex[:4]}"
    res = generate_weekly_market_digest(week_label=test_week)

    assert res["status"] == "success"
    assert res["week_label"] == test_week
    assert "summary_markdown" in res
    assert "Executive Summary" in res["summary_markdown"]
    assert "digest_id" in res

    # Retrieve from DB
    record = get_weekly_digest(res["digest_id"])
    assert record is not None
    assert record["week_label"] == test_week
    assert "movers" in record["payload"]

    # Clean up test row
    from db.db_workspace import get_workspace_connection
    conn = get_workspace_connection()
    conn.execute("DELETE FROM weekly_market_digests WHERE week_label = ?", (test_week,))
    conn.commit()
    conn.close()


# ---------------- 4. INTERNATIONAL MARKET & FX ENGINE ----------------

def test_currency_conversion():
    # Parity with itself
    assert convert_currency(100.0, "USD", "USD") == 100.0
    # JPY to USD (750 JPY @ ~0.0066 = ~$4.95)
    usd_val = convert_currency(750, "JPY", "USD")
    assert 4.0 <= usd_val <= 6.0
    # EUR to USD (15.00 EUR @ 1.085 = ~$16.28)
    eur_usd = convert_currency(15.0, "EUR", "USD")
    assert 15.0 <= eur_usd <= 18.0


def test_cross_market_opportunity_evaluation():
    eval_res = evaluate_cross_market_opportunity(
        title="Solo Dungeon Monarch",
        source_region="japan",
        target_region="us",
        source_format="tankobon",
        domestic_price=750,
        domestic_units_sold=45000,
        genre="Fantasy Action"
    )

    assert eval_res["status"] == "success"
    assert "source_market" in eval_res
    assert "target_market" in eval_res
    assert "localization_economics" in eval_res
    assert "import_viability" in eval_res

    # Pricing expansion ratio: ~$14.99 US / ~$4.95 domestic ~ 3.0x
    assert eval_res["target_market"]["pricing_expansion_ratio"] >= 2.0
    assert eval_res["import_viability"]["score"] >= 65.0
    assert eval_res["localization_economics"]["break_even_units"] > 0


# ---------------- 5. REST API ROUTER INTEGRATION ----------------

def test_api_competitor_calendar(client):
    res = client.get("/api/intelligence/competitor-calendar")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert "timeline" in data

    sync_res = client.post("/api/intelligence/competitor-calendar/sync")
    assert sync_res.status_code == 200
    sync_data = sync_res.json()
    assert sync_data["status"] == "success"
    assert "calendar" in sync_data


def test_api_saved_searches(client):
    # Create
    post_res = client.post("/api/intelligence/searches", json={
        "name": "API Test Query",
        "query_text": "cyberpunk thriller",
        "category_key": "comics_graphic_novels"
    })
    assert post_res.status_code == 200
    search_id = post_res.json()["saved_search"]["id"]

    # List
    list_res = client.get("/api/intelligence/searches")
    assert list_res.status_code == 200
    assert list_res.json()["count"] >= 1

    # Delete
    del_res = client.delete(f"/api/intelligence/searches/{search_id}")
    assert del_res.status_code == 200
    assert del_res.json()["deleted"] is True


def test_api_weekly_reports(client):
    res = client.get("/api/intelligence/reports/weekly?limit=5")
    assert res.status_code == 200
    assert "digests" in res.json()


def test_api_international_eval(client):
    res = client.post("/api/intelligence/international/evaluate", json={
        "title": "Villainess Guild Master",
        "source_region": "korea",
        "target_region": "us",
        "source_format": "webtoon_print",
        "domestic_price": 16500,
        "domestic_units_sold": 35000
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["import_viability"]["score"] > 50
