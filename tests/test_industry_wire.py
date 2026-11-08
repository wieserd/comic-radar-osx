"""
Unit and Integration Tests for Industry Wire & Licensing Dispatches
tests/test_industry_wire.py

Tests:
1. Feed Generation & Data Provenance Integrity
2. Category, Publisher, and Keyword Filtering
3. Real-Time Solicitations Baseline Ingestion
4. Synchronization Endpoint via FastAPI TestClient
"""

import pytest
from fastapi.testclient import TestClient

from server import app
from engines.industry_wire_engine import (
    get_industry_wire_feed,
    sync_industry_wire_feed,
    WIRE_CATEGORIES,
    LANDMARK_WIRE_DISPATCHES
)


@pytest.fixture
def client():
    return TestClient(app)


def test_get_industry_wire_feed_structure():
    """Verify that the wire feed generates valid signals with complete taxonomy."""
    feed = get_industry_wire_feed()

    assert feed["status"] == "success"
    assert "metrics" in feed
    assert "dispatches" in feed
    assert "provenance" in feed

    metrics = feed["metrics"]
    assert metrics["tracked_imprints_count"] > 0
    assert metrics["licensing_signals_count"] > 0
    assert metrics["active_solicitations_count"] > 0
    assert "book_trade_ratio" in metrics

    dispatches = feed["dispatches"]
    assert len(dispatches) >= len(LANDMARK_WIRE_DISPATCHES)

    first = dispatches[0]
    assert "id" in first
    assert "publisher" in first
    assert "category" in first
    assert "headline" in first
    assert "summary" in first
    assert "creator_takeaway" in first
    assert "source_name" in first
    assert "source_url" in first

    # Provenance verification
    assert feed["provenance"]["metric_type"] == "PRIMARY_SOURCE_TELEMETRY"


def test_filter_industry_wire_by_category():
    """Verify category filtering strictly filters down to the requested category."""
    feed_licensing = get_industry_wire_feed(category="LICENSING")
    assert feed_licensing["selected_category"] == "LICENSING"
    assert len(feed_licensing["dispatches"]) > 0
    for d in feed_licensing["dispatches"]:
        assert d["category"] == "LICENSING"

    feed_dist = get_industry_wire_feed(category="DISTRIBUTION")
    assert feed_dist["selected_category"] == "DISTRIBUTION"
    assert len(feed_dist["dispatches"]) > 0
    for d in feed_dist["dispatches"]:
        assert d["category"] == "DISTRIBUTION"


def test_filter_industry_wire_by_publisher_and_search():
    """Verify publisher-specific and keyword search filtering."""
    # Filter by publisher
    feed_viz = get_industry_wire_feed(publisher="VIZ Media")
    assert len(feed_viz["dispatches"]) > 0
    for d in feed_viz["dispatches"]:
        assert "VIZ" in d["publisher"]

    # Filter by search term
    feed_compact = get_industry_wire_feed(search="Compact Comics")
    assert len(feed_compact["dispatches"]) >= 1
    assert any("Compact" in d["headline"] for d in feed_compact["dispatches"])


def test_sync_industry_wire_feed():
    """Verify synchronization function updates timestamps and returns status."""
    res = sync_industry_wire_feed()
    assert res["status"] == "success"
    assert res["total_dispatches"] > 0
    assert "synced_at" in res
    assert "feed" in res


def test_industry_wire_rest_api_endpoints(client):
    """Test REST API GET and POST endpoints via FastAPI TestClient."""
    # GET Feed
    res_get = client.get("/api/intelligence/industry-wire")
    assert res_get.status_code == 200
    data_get = res_get.json()
    assert data_get["status"] == "success"
    assert "metrics" in data_get
    assert len(data_get["dispatches"]) > 0

    # GET with parameters
    res_filtered = client.get("/api/intelligence/industry-wire?category=LICENSING&publisher=Yen%20Press")
    assert res_filtered.status_code == 200
    data_filtered = res_filtered.json()
    assert data_filtered["status"] == "success"
    for d in data_filtered["dispatches"]:
        assert d["category"] == "LICENSING"
        assert "Yen Press" in d["publisher"]

    # POST Sync
    res_sync = client.post("/api/intelligence/industry-wire/sync")
    assert res_sync.status_code == 200
    data_sync = res_sync.json()
    assert data_sync["status"] == "success"
    assert data_sync["total_dispatches"] > 0
