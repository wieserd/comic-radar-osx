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


# ============================================================================
# Phase 3: Connected Creative Workflow Integration Tests (Stages 01 -> 05)
# ============================================================================

def test_phase3_stage01_to_stage02_promotion(test_client):
    test_slug = f"phase3-proj-{uuid.uuid4().hex[:6]}"

    # Promote Opportunity to Stage 02
    res = test_client.post(
        "/api/pipeline/promote/opportunity-to-ideation",
        json={
            "report_id": f"opp-{uuid.uuid4().hex[:6]}",
            "project_slug": test_slug,
            "opportunity_title": "Surge in Reincarnated Alchemist Manga",
            "asin": "B0TESTOPP1",
            "genre": "Fantasy",
            "subgenre": "Isekai / Crafting",
            "niche_gap": "Lack of high-detail alchemical economics in current top 100",
            "target_audience": "Seinen Manga Readers",
            "suggested_working_title": "The Forensic Alchemist",
            "suggested_hook": "Heroine uses quantitative chemistry to overturn corrupt guild monopoly"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["candidate"]["working_title"] == "The Forensic Alchemist"
    assert data["candidate"]["status"] == "Candidate"
    assert data["pipeline"]["current_stage"] == 2

    # Verify Stage 01 deliverable was completed
    stage1_delivs = data["pipeline"]["deliverables"]["1"]
    market_rep = next((d for d in stage1_delivs if d["id"] == "market_opp_report"), None)
    assert market_rep is not None
    assert market_rep["done"] is True


def test_phase3_stage02_to_stage03_promotion(test_client):
    test_slug = f"phase3-proj-{uuid.uuid4().hex[:6]}"

    # 1. Create a candidate in Stage 02
    cand_res = test_client.post(
        "/api/pipeline/candidate",
        json={
            "candidate_id": f"cand-{uuid.uuid4().hex[:6]}",
            "project_slug": test_slug,
            "working_title": "Shadow Bureaucracy",
            "logline": "A disgraced civil servant audits magical tax evasion.",
            "premise": "Full premise details.",
            "genre": "Urban Fantasy",
            "status": "Candidate"
        }
    )
    assert cand_res.status_code == 200
    cand_id = cand_res.json()["candidate"]["candidate_id"]

    # 2. Promote candidate to Stage 03
    promo_res = test_client.post(
        "/api/pipeline/promote/candidate-to-concept",
        json={"candidate_id": cand_id, "project_slug": test_slug}
    )
    assert promo_res.status_code == 200
    data = promo_res.json()
    assert data["success"] is True
    assert data["candidate"]["status"] == "Selected"
    assert data["pipeline"]["current_stage"] == 3

    # Verify Stage 02 deliverable concept_candidates is done
    stage2_delivs = data["pipeline"]["deliverables"]["2"]
    cand_deliv = next((d for d in stage2_delivs if d["id"] == "concept_candidates"), None)
    assert cand_deliv is not None
    assert cand_deliv["done"] is True


def test_phase3_stage03_to_stage04_promotion(test_client):
    test_slug = f"phase3-proj-{uuid.uuid4().hex[:6]}"

    # Promote 14-Section Concept Dossier to Stage 04 Validation
    dossier = {
        "title": "Apothecary of Shadows",
        "working_title": "Apothecary of Shadows",
        "logline": "Deadly poisons become medical miracles under a royal decree.",
        "sections": {
            "logline": "Deadly poisons become medical miracles.",
            "core_conflict": "Curing a plague while evading royal execution.",
            "setting_and_worldbuilding": "Victorian-inspired walled empire"
        }
    }

    res = test_client.post(
        "/api/pipeline/promote/concept-to-validation",
        json={"project_slug": test_slug, "concept_dossier": dossier}
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["pipeline"]["current_stage"] == 4
    assert data["pipeline"]["stage_status"] == "In Review"

    # Verify Stage 03 deliverable concept_dossier is marked done
    stage3_delivs = data["pipeline"]["deliverables"]["3"]
    dossier_deliv = next((d for d in stage3_delivs if d["id"] == "concept_dossier"), None)
    assert dossier_deliv is not None
    assert dossier_deliv["done"] is True


def test_phase3_stage04_commercial_greenlight_approved(test_client):
    test_slug = f"phase3-proj-{uuid.uuid4().hex[:6]}"

    concept_dossier = {
        "title": "Titan Hunter Noir",
        "working_title": "Titan Hunter Noir",
        "logline": "In a drowned metropolis, a detective hunts cybernetic behemoths.",
        "premise": "Full commercial cyberpunk noir premise.",
        "setting": "Neo-Venice drowned district",
        "conflict": "Detective vs Syndicate megacorps",
        "central_themes": ["Corporate hubris", "Human dignity"],
        "demographics": {"target_demographic": "Manga & Graphic Novel Readership 18-35"}
    }

    strategy_pillars = {
        "metadata": {"comp_asin": "B0GREENLIGHT1", "comp_title": "Cyber Bestseller"},
        "pillar_economics": {"list_price": "$13.99", "net_royalty": "$4.85", "margin_pct": "35%"},
        "pillar_production": {"trim_size": '5" x 7.5"', "page_count": "192 Pages"}
    }

    # Submit Greenlight Approval
    res = test_client.post(
        "/api/pipeline/promote/commercial-greenlight",
        json={
            "project_slug": test_slug,
            "decision": "Approved",
            "decision_rationale": "Strong comp sales velocity and $4.85 unit margin confirmed.",
            "approved_by": "Senior Publishing Board",
            "concept_dossier": concept_dossier,
            "strategy_pillars": strategy_pillars,
            "financial_model": {"list_price": "$13.99", "net_royalty": "$4.85"}
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["decision"] == "Approved"
    assert data["pipeline"]["current_stage"] == 5
    assert data["pipeline"]["stage_status"] == "Approved"

    # Verify Stage 04 deliverables are all done
    stage4_delivs = data["pipeline"]["deliverables"]["4"]
    for d in stage4_delivs:
        assert d["done"] is True

    # Verify Series Bible was initialized in database
    bible = data.get("series_bible")
    assert bible is not None
    assert bible["slug"] == test_slug
    assert bible["title"] == "Titan Hunter Noir"
    assert bible["setting"] == "Neo-Venice drowned district"

    # Verify Blueprint retrieval endpoint
    bp_res = test_client.get(f"/api/pipeline/blueprint/{test_slug}")
    assert bp_res.status_code == 200
    assert bp_res.json()["success"] is True
    assert bp_res.json()["blueprint"]["decision"] == "Approved"


def test_phase3_stage04_greenlight_needs_revision(test_client):
    test_slug = f"phase3-rev-{uuid.uuid4().hex[:6]}"

    res = test_client.post(
        "/api/pipeline/promote/commercial-greenlight",
        json={
            "project_slug": test_slug,
            "decision": "Needs Revision",
            "decision_rationale": "Target audience too diffuse; narrow tone corridor in Stage 03."
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["decision"] == "Needs Revision"
    assert data["pipeline"]["current_stage"] == 3
    assert data["pipeline"]["stage_status"] == "Needs Revision"

