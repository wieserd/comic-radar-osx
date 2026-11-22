"""
Unit and Integration Tests for Manga Storyboard & Panel Planner (Nemuri / ネーム)
tests/test_production_storyboard.py

Verifies:
1. Storyboard panel database persistence (saving, updating, retrieving page panels).
2. Deleting panels and cascade/order consistency.
3. Manga manifest calculation across multi-page layouts (total pages, total panels, total sketches).
4. REST API endpoints via FastAPI TestClient:
   - GET /api/production/storyboard/page/{slug}/{chapter}/{page}
   - POST /api/production/storyboard/panel/save
   - POST /api/production/storyboard/panel/delete
   - GET /api/production/storyboard/manifest/{slug}
5. Clean database teardown so tests never leave orphaned records.
"""
import pytest
import uuid
import sqlite3
from fastapi.testclient import TestClient

from server import app
from core.config import WORKSPACE_DB_PATH
from db.db_production import (
    init_production_tables,
    get_storyboard_page_panels,
    save_storyboard_panel,
    delete_storyboard_panel,
    get_storyboard_manifest
)


@pytest.fixture
def test_client():
    return TestClient(app)


@pytest.fixture
def test_slug():
    slug = f"test-manga-{uuid.uuid4().hex[:6]}"
    yield slug

    # Teardown test data
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM storyboard_panels WHERE project_slug = ?", (slug,))
    conn.commit()
    conn.close()


def test_storyboard_panel_db_crud(test_slug):
    """Verifies direct DB CRUD operations for storyboard panels."""
    init_production_tables()

    # 1. Save Panel 1
    panel1_data = {
        "panel_id": f"panel-{test_slug}-CH1-p1-n1",
        "project_slug": test_slug,
        "chapter_num": "CH 1",
        "page_number": 1,
        "panel_number": 1,
        "shot_type": "Establishing Shot",
        "characters": ["Kaelen"],
        "character_emotion": "Mann mit Hut, verärgert",
        "visual_description": "Regnerische Seitengasse mit Laterne",
        "dialogue": "Kaelen: 'Sie sind schon hier...'",
        "location_note": "Old Town Alley",
        "sketch_image_data": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
        "notes": "Use 60L 20% tone on alley shadow"
    }
    saved1 = save_storyboard_panel(panel1_data)
    assert saved1["panel_id"] == panel1_data["panel_id"]
    assert saved1["character_emotion"] == "Mann mit Hut, verärgert"
    assert saved1["characters"] == ["Kaelen"]

    # 2. Save Panel 2 on same page
    panel2_data = {
        "panel_id": f"panel-{test_slug}-CH1-p1-n2",
        "project_slug": test_slug,
        "chapter_num": "CH 1",
        "page_number": 1,
        "panel_number": 2,
        "shot_type": "Close-up (CU)",
        "characters": ["Elena"],
        "character_emotion": "Frau spricht, ängstlich",
        "visual_description": "Augen weit aufgerissen",
        "dialogue": "Elena: 'Lauf, Kaelen! Schnell!'",
        "location_note": "Old Town Alley",
        "sketch_image_data": "",
        "notes": "Speedlines pointing toward center"
    }
    saved2 = save_storyboard_panel(panel2_data)
    assert saved2["panel_id"] == panel2_data["panel_id"]

    # 3. Retrieve page panels
    page1_panels = get_storyboard_page_panels(test_slug, "CH 1", 1)
    assert len(page1_panels) == 2
    assert page1_panels[0]["panel_number"] == 1
    assert page1_panels[1]["panel_number"] == 2
    assert page1_panels[0]["character_emotion"] == "Mann mit Hut, verärgert"
    assert page1_panels[1]["character_emotion"] == "Frau spricht, ängstlich"

    # 4. Manifest stats
    manifest = get_storyboard_manifest(test_slug, "CH 1")
    assert manifest["total_pages_with_panels"] == 1
    assert manifest["total_panels"] == 2
    assert manifest["total_sketches"] == 1
    assert 1 in manifest["page_map"]
    assert manifest["page_map"][1]["panel_count"] == 2
    assert manifest["page_map"][1]["sketch_count"] == 1

    # 5. Delete panel
    deleted = delete_storyboard_panel(panel1_data["panel_id"])
    assert deleted is True

    remaining = get_storyboard_page_panels(test_slug, "CH 1", 1)
    assert len(remaining) == 1
    assert remaining[0]["panel_id"] == panel2_data["panel_id"]


def test_storyboard_api_endpoints(test_client, test_slug):
    """Verifies FastAPI REST endpoints for the Storyboard & Panel Planner."""
    # 1. Initially page has 0 panels
    res = test_client.get(f"/api/production/storyboard/page/{test_slug}/CH%201/1")
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["panel_count"] == 0

    # 2. Save Panel via API
    payload = {
        "panel_id": f"panel-api-{test_slug}-p1-n1",
        "project_slug": test_slug,
        "chapter_num": "CH 1",
        "page_number": 1,
        "panel_number": 1,
        "shot_type": "Medium Shot (MS)",
        "characters": ["Rei", "Vane"],
        "character_emotion": "Konfrontation, angespannt",
        "dialogue": "Rei: 'Endstation.'",
        "visual_description": "Beide Kontrahenten stehen sich gegenüber",
        "location_note": "Hangar",
        "sketch_image_data": "data:image/png;base64,mockpng",
        "notes": "High contrast inks"
    }
    save_res = test_client.post("/api/production/storyboard/panel/save", json=payload)
    assert save_res.status_code == 200
    save_data = save_res.json()
    assert save_data["success"] is True
    assert save_data["panel"]["shot_type"] == "Medium Shot (MS)"
    assert "Rei" in save_data["panel"]["characters"]

    # 3. Fetch Page Panels via API
    get_res = test_client.get(f"/api/production/storyboard/page/{test_slug}/CH%201/1")
    assert get_res.status_code == 200
    get_data = get_res.json()
    assert get_data["panel_count"] == 1
    assert get_data["panels"][0]["character_emotion"] == "Konfrontation, angespannt"

    # 4. Fetch Manifest via API
    manifest_res = test_client.get(f"/api/production/storyboard/manifest/{test_slug}?chapter_num=CH%201")
    assert manifest_res.status_code == 200
    m_data = manifest_res.json()
    assert m_data["success"] is True
    assert m_data["manifest"]["total_panels"] == 1
    assert m_data["manifest"]["total_sketches"] == 1

    # 5. Delete Panel via API
    del_res = test_client.post("/api/production/storyboard/panel/delete", json={"panel_id": payload["panel_id"]})
    assert del_res.status_code == 200
    assert del_res.json()["success"] is True

    # 6. Verify Page is empty again
    post_del_res = test_client.get(f"/api/production/storyboard/page/{test_slug}/CH%201/1")
    assert post_del_res.json()["panel_count"] == 0
