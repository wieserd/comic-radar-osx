"""
Unit and Integration Tests for Publisher Share Matrix
tests/test_publisher_share.py

Tests:
1. Publisher and Imprint Normalization & Segment Attribution
2. Publisher Share Matrix Aggregations & Math Integrity
3. Category and Scope Filtering (active vs. all)
4. REST API Endpoint (/api/intelligence/publisher-share) via FastAPI TestClient
"""

import pytest
from fastapi.testclient import TestClient

from server import app
from engines.publisher_share_engine import (
    normalize_item_publisher,
    build_publisher_share_matrix,
    PUBLISHER_RULES,
    SEGMENT_METADATA
)


@pytest.fixture
def api_client():
    return TestClient(app)


def test_normalize_item_publisher_landmark_cases():
    """Verify landmark titles and creators map accurately to expected publishers and segments."""
    # Scholastic / Graphix
    res_dogman = normalize_item_publisher("Dog Man: A Sprinkle in Time", "Dav Pilkey")
    assert res_dogman["name"] == "Scholastic / Graphix"
    assert res_dogman["segment"] == "YA_GRAPHIC_NOVEL"
    assert res_dogman["is_conglomerate"] is True
    assert res_dogman["dossier_slug"] == "scholastic graphix"

    # DC Comics
    res_batman = normalize_item_publisher("Absolute Batman Vol. 1", "Scott Snyder")
    assert res_batman["name"] == "DC Comics"
    assert res_batman["segment"] == "BIG2"
    assert res_batman["is_conglomerate"] is True
    assert res_batman["dossier_slug"] == "dc comics"

    # Marvel Comics
    res_xmen = normalize_item_publisher("Uncanny X-Men #42", "Gail Simone")
    assert res_xmen["name"] == "Marvel Comics"
    assert res_xmen["segment"] == "BIG2"
    assert res_xmen["is_conglomerate"] is True
    assert res_xmen["dossier_slug"] == "marvel comics"

    # VIZ Media
    res_chainsaw = normalize_item_publisher("Chainsaw Man, Vol. 1", "Tatsuki Fujimoto")
    assert res_chainsaw["name"] == "VIZ Media"
    assert res_chainsaw["segment"] == "MANGA"
    assert res_chainsaw["is_conglomerate"] is True
    assert res_chainsaw["dossier_slug"] == "viz media"

    # Fantagraphics Books
    res_peanuts = normalize_item_publisher("The Complete Peanuts Vol. 1", "Charles M. Schulz")
    assert res_peanuts["name"] == "Fantagraphics Books"
    assert res_peanuts["segment"] == "LITERARY_ARCHIVAL"
    assert res_peanuts["is_conglomerate"] is False
    assert res_peanuts["dossier_slug"] == "fantagraphics"

    # Indie / KDP Fallback
    res_unknown = normalize_item_publisher("Cyberpunk Bounty Hunter Chronicles", "Random Author 12345")
    assert res_unknown["name"] == "Indie / KDP Self-Published"
    assert res_unknown["segment"] == "INDIE_KDP"
    assert res_unknown["is_conglomerate"] is False
    assert res_unknown["dossier_slug"] is None


def test_build_publisher_share_matrix_active_scope():
    """Verify matrix calculation on active chart snapshot."""
    data = build_publisher_share_matrix(category_key="all", scope="active")

    assert data["status"] == "success"
    assert data["scope"] == "active"
    assert data["category_key"] == "all"

    metrics = data["metrics"]
    assert metrics["total_titles"] > 0
    assert metrics["active_imprints_count"] > 0
    assert 0 <= metrics["conglomerate_big4_share_pct"] <= 100
    assert 0 <= metrics["indie_title_share_pct"] <= 100
    assert metrics["market_avg_price"] > 0
    assert metrics["total_est_daily_volume_units"] > 0

    # Segments validation
    assert len(data["segments"]) > 0
    seg_keys = {s["segment_key"] for s in data["segments"]}
    assert "INDIE_KDP" in seg_keys

    # Imprints League Table validation
    assert len(data["imprints"]) > 0
    top_imprint = data["imprints"][0]
    assert "name" in top_imprint
    assert "title_count" in top_imprint
    assert "title_share_pct" in top_imprint
    assert "est_daily_units" in top_imprint
    assert "avg_price" in top_imprint
    assert top_imprint["rank"] == 1

    # Directives validation
    assert len(data["directives"]) >= 3
    for d in data["directives"]:
        assert "id" in d
        assert "title" in d
        assert "action" in d

    # Provenance envelope
    assert "provenance" in data
    assert data["provenance"]["metric_type"] == "OBSERVED_TELEMETRY"


def test_build_publisher_share_matrix_all_scope():
    """Verify historical / catalog dataset scope."""
    data_active = build_publisher_share_matrix(scope="active")
    data_all = build_publisher_share_matrix(scope="all")

    assert data_all["status"] == "success"
    assert data_all["metrics"]["total_titles"] >= data_active["metrics"]["total_titles"]
    assert data_all["metrics"]["active_imprints_count"] >= 10


def test_publisher_share_rest_api_endpoint(api_client):
    """Test GET /api/intelligence/publisher-share endpoint returns 200 and schema."""
    response = api_client.get("/api/intelligence/publisher-share")
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "success"
    assert "metrics" in data
    assert "segments" in data
    assert "imprints" in data
    assert "directives" in data
    assert "provenance" in data

    # Test filtering by scope and category
    res_manga = api_client.get("/api/intelligence/publisher-share?category_key=manga&scope=all")
    assert res_manga.status_code == 200
    data_manga = res_manga.json()
    assert data_manga["status"] == "success"
    assert data_manga["category_key"] == "manga"
