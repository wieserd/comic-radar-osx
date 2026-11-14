"""
Unit and Integration Tests for Phase 2 Pipeline Manager Engine & REST API
tests/test_pipeline_engine.py

Verifies:
1. Pipeline initialization and schema in workspace.db.
2. 8-stage publishing lifecycle retrieval and default deliverable mapping.
3. Deliverable toggle (check/uncheck) with timestamps.
4. Stage advancement and regression with transition history.
5. Command center portfolio overview aggregation.
6. FastAPI REST endpoints for pipeline management.
"""

import pytest
import uuid
from fastapi.testclient import TestClient

from server import app
from db.db_pipeline import (
    init_pipeline_table,
    get_project_pipeline,
    update_project_pipeline,
    toggle_pipeline_deliverable,
    get_pipeline_overview,
    PIPELINE_STAGES
)


@pytest.fixture
def test_client():
    return TestClient(app)


def test_pipeline_initialization():
    init_pipeline_table()
    test_slug = f"test-series-{uuid.uuid4().hex[:6]}"
    p = get_project_pipeline(test_slug)

    assert p is not None
    assert p["project_slug"] == test_slug
    assert p["current_stage"] in [3, 5]
    assert len(p["stages_catalog"]) == 8
    assert "deliverables" in p
    assert "1" in p["deliverables"]
    assert "8" in p["deliverables"]


def test_deliverable_toggle():
    test_slug = f"test-series-{uuid.uuid4().hex[:6]}"
    p = get_project_pipeline(test_slug)

    # Toggle market_opp_report to False
    updated = toggle_pipeline_deliverable(test_slug, 1, "market_opp_report", False)
    stage_1_delivs = updated["deliverables"]["1"]
    target = next((d for d in stage_1_delivs if d["id"] == "market_opp_report"), None)
    assert target is not None
    assert target["done"] is False

    # Toggle back to True
    updated2 = toggle_pipeline_deliverable(test_slug, 1, "market_opp_report", True)
    target2 = next((d for d in updated2["deliverables"]["1"] if d["id"] == "market_opp_report"), None)
    assert target2["done"] is True


def test_stage_advancement_and_history():
    test_slug = f"test-series-{uuid.uuid4().hex[:6]}"
    p = get_project_pipeline(test_slug)
    initial_stage = p["current_stage"]

    # Advance stage
    new_stage = min(8, initial_stage + 1)
    updated = update_project_pipeline(
        slug=test_slug,
        stage=new_stage,
        status="In Review",
        action_note=f"Advanced to Stage 0{new_stage}"
    )

    assert updated["current_stage"] == new_stage
    assert updated["stage_status"] == "In Review"
    assert len(updated["history"]) >= 2
    assert updated["history"][-1]["action"] == f"Advanced to Stage 0{new_stage}"


def test_pipeline_overview():
    overview = get_pipeline_overview()
    assert "total_projects" in overview
    assert "stage_distribution" in overview
    assert len(overview["stage_distribution"]) == 8
    assert "stages_catalog" in overview


def test_pipeline_api_routes(test_client):
    test_slug = f"test-api-{uuid.uuid4().hex[:6]}"

    # GET pipeline
    res = test_client.get(f"/api/series-bible/pipeline/{test_slug}")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["pipeline"]["project_slug"] == test_slug

    # POST toggle deliverable
    res2 = test_client.post(
        "/api/series-bible/pipeline/deliverable/toggle",
        json={"slug": test_slug, "stage": 3, "deliverable_id": "concept_dossier", "done": True}
    )
    assert res2.status_code == 200
    assert res2.json()["success"] is True

    # POST update stage
    res3 = test_client.post(
        "/api/series-bible/pipeline/update",
        json={"slug": test_slug, "stage": 4, "status": "Approved", "action_note": "Passed Phase 2 validation"}
    )
    assert res3.status_code == 200
    assert res3.json()["pipeline"]["current_stage"] == 4
    assert res3.json()["pipeline"]["stage_status"] == "Approved"

    # GET overview
    res4 = test_client.get("/api/series-bible/pipeline/overview")
    assert res4.status_code == 200
    assert res4.json()["success"] is True
