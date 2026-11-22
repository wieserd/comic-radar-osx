"""
Unit and Integration Tests for In-App Concept Permutator & Matrix Generator
tests/test_matrix_generator.py
"""
import pytest
from fastapi.testclient import TestClient
from server import app
from db.db_blueprints import get_archived_blueprints


@pytest.fixture
def client():
    return TestClient(app)


def test_matrix_generate_validation_error(client):
    # Empty inputs must return 400
    res = client.post("/api/blueprints/matrix-generate", json={
        "category_key": "manga",
        "protagonists": [],
        "incidents": [],
        "twists": []
    })
    assert res.status_code == 400
    data = res.json()
    assert data["success"] is False
    assert "error" in data


def test_matrix_generate_successful_permutation(client):
    payload = {
        "category_key": "manga",
        "badge": "TEST MATRIX",
        "tags": "Cyberpunk; Mecha; Action",
        "format_name": 'Paperback (5" x 7.5" Manga Tankobon), B&W, 192 Pages',
        "price": "$12.99",
        "est_royalty": "$4.19 Net Royalty / Copy",
        "target_velocity": "Top 50 Manga",
        "strategy": "Weekly digital chapters + physical tankobon release.",
        "protagonists": [
            "Vesper - a decommissioned mech pilot turned scrap salvager",
            "Kira - a rogue neural hacker with the last analog brain"
        ],
        "incidents": [
            "intercepts an encrypted data core - threatens the Megacorp Syndicate",
            "recovers an antique mech with sentient AI - becomes the most hunted pilot"
        ],
        "twists": [
            "Their neural enhancements are overwriting childhood memories.",
            "The Megacorp CEO hunting them is their own biological parent."
        ],
        "save_to_vault": True
    }

    res = client.post("/api/blueprints/matrix-generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    # 2 Protagonists * 2 Incidents * 2 Twists = 8 Permutations
    assert data["total_generated"] == 8
    assert data["saved_count"] >= 8
    assert len(data["samples"]) <= 3

    # Verify blueprints are queryable in DB with tag filter
    bps = get_archived_blueprints(category_key="manga", tag="Cyberpunk")
    assert len(bps) >= 8
    matching_test_bps = [b for b in bps if b.get("badge") == "TEST MATRIX"]
    assert len(matching_test_bps) >= 8
    first = matching_test_bps[0]
    assert "Cyberpunk" in first.get("notes", "")

    # Clean up test rows immediately so test runs never pollute the production database
    from db.db_workspace import get_workspace_connection
    conn = get_workspace_connection()
    conn.execute("DELETE FROM blueprints WHERE badge = 'TEST MATRIX'")
    conn.commit()
    conn.close()
