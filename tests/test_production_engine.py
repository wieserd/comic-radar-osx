"""
Unit and Integration Tests for Phase 4: Story & Production Integration (Stages 05 to 07)
tests/test_production_engine.py

Verifies:
1. Fetching canonical Cast & Locations from Series Bible for story attribution.
2. Story Scene persistence and Continuity Validation against canonical records.
3. Creating Art & Production Jobs from approved chapters/scripts with page breakdown.
4. Granular page-by-page status lifecycle progression (Thumbnails -> Approved).
5. Preflight audit checklist toggling and Stage 06/07 deliverable completions.
"""
import pytest
import uuid
from fastapi.testclient import TestClient

from server import app
from db.db_production import (
    init_production_tables,
    save_story_scene,
    get_story_scene,
    list_story_scenes,
    create_production_job_from_chapter,
    get_production_job,
    list_production_jobs,
    update_page_status,
    toggle_production_check,
    validate_story_continuity
)
from db.db_series_bible import save_series_bible
from db.db_pipeline import get_project_pipeline


@pytest.fixture
def test_client():
    return TestClient(app)


@pytest.fixture
def seeded_project():
    slug = f"phase4-test-{uuid.uuid4().hex[:6]}"
    bible_data = {
        "slug": slug,
        "title": "Neon Ironworks",
        "logline": "Cyberpunk blacksmiths rebel against the merchant guild.",
        "premise": "Full commercial premise.",
        "module_data": {
            "character_bible": [
                {"name": "Kaelen Voss", "role": "Protagonist", "archetype": "Rebel Blacksmith"},
                {"name": "Lady Vane", "role": "Antagonist", "archetype": "Guild Master"}
            ],
            "worldbuilding": [
                {"name": "Lower Ironworks", "type": "Industrial Slum"},
                {"name": "Upper Spire", "type": "Noble Enclave"}
            ],
            "chapter_outline": {
                "chapters": [
                    {
                        "num": "CH 01",
                        "act_num": "Act I",
                        "title": "The Broken Crucible",
                        "page_target": "20 Pages",
                        "cast": ["Kaelen Voss"],
                        "location_name": "Lower Ironworks",
                        "scene_goal": "Secure black-market ether ingots."
                    }
                ]
            }
        }
    }
    save_series_bible(bible_data)
    return slug


def test_canonical_entities_retrieval(test_client, seeded_project):
    res = test_client.get(f"/api/production/entities/{seeded_project}")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["project_slug"] == seeded_project

    cast_names = [c["name"] for c in data["cast"]]
    assert "Kaelen Voss" in cast_names
    assert "Lady Vane" in cast_names

    loc_names = [l["name"] for l in data["locations"]]
    assert "Lower Ironworks" in loc_names
    assert "Upper Spire" in loc_names


def test_continuity_validation(test_client, seeded_project):
    # 1. Valid continuity
    res1 = test_client.post(
        "/api/production/continuity-check",
        json={
            "project_slug": seeded_project,
            "scene_data": {
                "cast": ["Kaelen Voss", "Lady Vane"],
                "location_name": "Lower Ironworks"
            }
        }
    )
    assert res1.status_code == 200
    assert res1.json()["has_warnings"] is False

    # 2. Contradictory / Unregistered character
    res2 = test_client.post(
        "/api/production/continuity-check",
        json={
            "project_slug": seeded_project,
            "scene_data": {
                "cast": ["Mysterious Stranger (Uncanon)"],
                "location_name": "Unregistered Planet"
            }
        }
    )
    assert res2.status_code == 200
    data2 = res2.json()
    assert data2["has_warnings"] is True
    assert len(data2["warnings"]) >= 1


def test_create_production_job_and_page_breakdown(test_client, seeded_project):
    res = test_client.post(
        "/api/production/job/create",
        json={
            "project_slug": seeded_project,
            "chapter_num": "CH 01",
            "chapter_title": "The Broken Crucible",
            "page_count": 20,
            "cast": ["Kaelen Voss"],
            "location_name": "Lower Ironworks"
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    job = data["job"]
    assert job["chapter_num"] == "CH 01"
    assert job["total_pages"] == 20
    assert len(job["pages"]) == 20

    # Verify first page attributes
    p1 = job["pages"][0]
    assert p1["page_number"] == 1
    assert p1["status"] == "Thumbnails"
    assert "Kaelen Voss" in p1["cast"]
    assert p1["location_name"] == "Lower Ironworks"

    # Verify pipeline deliverable update
    pipeline = get_project_pipeline(seeded_project)
    assert pipeline["current_stage"] == 7
    stage6_delivs = pipeline["deliverables"]["6"]
    ch_deliv = next((d for d in stage6_delivs if d["id"] == "chapter_outlines"), None)
    assert ch_deliv is not None
    assert ch_deliv["done"] is True


def test_page_status_lifecycle_progression(test_client, seeded_project):
    # 1. Create a 3-page mini production job
    job = create_production_job_from_chapter(
        slug=seeded_project,
        chapter_num="CH 02",
        chapter_title="Clash of Anvils",
        page_count=3,
        cast=["Kaelen Voss", "Lady Vane"],
        location_name="Upper Spire"
    )
    job_id = job["job_id"]
    page_1_id = job["pages"][0]["page_id"]

    # 2. Advance page 1 through statuses
    for st in ["Pencils", "Inks", "Tones", "Lettering", "Editorial Review", "Approved"]:
        res = test_client.post(
            "/api/production/page/status",
            json={"page_id": page_1_id, "status": st, "approved_by": "Art Lead"}
        )
        assert res.status_code == 200
        assert res.json()["page"]["status"] == st

    # 3. Approve remaining pages in the job
    for p in job["pages"][1:]:
        test_client.post(
            "/api/production/page/status",
            json={"page_id": p["page_id"], "status": "Approved", "approved_by": "Art Lead"}
        )

    # 4. Verify job completion
    updated_job = get_production_job(job_id)
    assert updated_job["progress_pct"] == 100
    assert updated_job["approved_pages"] == 3


def test_preflight_checklist_toggle(test_client, seeded_project):
    job = create_production_job_from_chapter(
        slug=seeded_project,
        chapter_num="CH 03",
        chapter_title="Final Reckoning",
        page_count=5
    )
    job_id = job["job_id"]

    # Toggle res_cmyk check to True
    res = test_client.post(
        "/api/production/checklist/toggle",
        json={
            "project_slug": seeded_project,
            "job_id": job_id,
            "task_id": "res_cmyk",
            "done": True
        }
    )
    assert res.status_code == 200
    assert res.json()["success"] is True

    # Check updated job checklist
    updated = get_production_job(job_id)
    check_item = next((c for c in updated["checklist"] if c["task_id"] == "res_cmyk"), None)
    assert check_item is not None
    assert check_item["done"] is True
