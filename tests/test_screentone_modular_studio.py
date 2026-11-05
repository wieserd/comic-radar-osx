"""
Automated Test Suite for Screentone Modular Studio
tests/test_screentone_modular_studio.py

Tests:
1. Database CRUD for Python Presets & Uploaded SVGs
2. SVG Sanitization (Script stripping, event handler removal, XML validation)
3. API Endpoints for Presets, Custom SVGs, Tag Aggregation, and Universal Search
"""

import pytest
from fastapi.testclient import TestClient

from server import app
from db.db_workspace import get_workspace_connection
from db.db_screentones import (
    save_screentone_preset,
    get_screentone_presets,
    get_screentone_preset_by_id,
    update_screentone_preset_tags,
    delete_screentone_preset,
    save_uploaded_svg,
    get_uploaded_svgs,
    get_uploaded_svg_by_id,
    update_uploaded_svg_tags,
    delete_uploaded_svg,
    save_uploaded_background,
    get_uploaded_backgrounds,
    get_uploaded_background_by_id,
    update_uploaded_background_tags,
    delete_uploaded_background,
    get_screentone_tag_cloud
)
from engines.screentone_svg import sanitize_user_svg

client = TestClient(app)


def test_svg_sanitization_security():
    # 1. Clean valid SVG
    clean_svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40"/></svg>'
    sanitized, err = sanitize_user_svg(clean_svg)
    assert err is None
    assert "<circle" in sanitized

    # 2. Malicious script tag
    xss_svg = '<svg xmlns="http://www.w3.org/2000/svg"><script>alert("xss")</script><rect width="10" height="10"/></svg>'
    sanitized_xss, err = sanitize_user_svg(xss_svg)
    assert err is None
    assert "<script" not in sanitized_xss
    assert "alert" not in sanitized_xss

    # 3. Malicious event handler
    event_svg = '<svg xmlns="http://www.w3.org/2000/svg"><circle cx="10" cy="10" r="5" onload="stealCookies()" onclick="bad()"/></svg>'
    sanitized_event, err = sanitize_user_svg(event_svg)
    assert err is None
    assert "onload" not in sanitized_event
    assert "onclick" not in sanitized_event

    # 4. Invalid XML structure
    broken_svg = '<svg><unclosed_tag></svg>'
    _, err_broken = sanitize_user_svg(broken_svg)
    assert err_broken is not None


def test_database_screentone_presets_crud():
    conn = get_workspace_connection()

    # Create
    preset_data = {
        "name": "Test Climax Lightning",
        "category": "manga_sfx",
        "pattern_id": "fx_lightning_cracks",
        "density": 0.40,
        "frequency": 24,
        "mode": "RGBA",
        "compound_config_json": {"enable_lightning": True, "count": 18},
        "tags": "test, action, lightning",
        "notes": "Testing preset persistence"
    }
    pid = save_screentone_preset(conn, preset_data)
    assert pid.startswith("preset_")

    # Read
    item = get_screentone_preset_by_id(conn, pid)
    assert item is not None
    assert item["name"] == "Test Climax Lightning"
    assert "lightning" in item["tag_list"]

    # Update Tags
    ok_tag = update_screentone_preset_tags(conn, pid, "test, updated_tag, climax")
    assert ok_tag is True
    updated_item = get_screentone_preset_by_id(conn, pid)
    assert "updated_tag" in updated_item["tag_list"]

    # Delete
    ok_del = delete_screentone_preset(conn, pid)
    assert ok_del is True
    assert get_screentone_preset_by_id(conn, pid) is None

    conn.close()


def test_database_uploaded_svgs_crud():
    conn = get_workspace_connection()

    svg_data = {
        "title": "Test Custom Dot Matrix",
        "svg_content": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50"><circle cx="25" cy="25" r="10"/></svg>',
        "category": "Custom SVG",
        "tags": "custom, dots, test",
        "author": "MangaArtist99"
    }
    svg_id = save_uploaded_svg(conn, svg_data)
    assert svg_id.startswith("svg_")

    item = get_uploaded_svg_by_id(conn, svg_id)
    assert item is not None
    assert item["title"] == "Test Custom Dot Matrix"
    assert "dots" in item["tag_list"]

    # Delete
    delete_uploaded_svg(conn, svg_id)
    assert get_uploaded_svg_by_id(conn, svg_id) is None

    conn.close()


def test_api_screentone_presets_lifecycle():
    # 1. Save Preset via POST
    payload = {
        "name": "API Test Inazuma Arc",
        "category": "manga_sfx",
        "pattern_id": "preset_inazuma_flash",
        "density": 0.55,
        "frequency": 24,
        "tags": "shonen, lightning, blast",
        "notes": "Integration test note"
    }
    res = client.post("/api/creative-assets/presets", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    preset_id = data["id"]

    # 2. List Presets via GET
    res_list = client.get("/api/creative-assets/presets")
    assert res_list.status_code == 200
    list_data = res_list.json()
    assert any(p["id"] == preset_id for p in list_data["presets"])

    # 3. Update Tags via PUT
    res_put = client.put(f"/api/creative-assets/presets/{preset_id}/tags", json={"tags": "shonen, battle, final"})
    assert res_put.status_code == 200

    # 4. Clean up via DELETE
    res_del = client.delete(f"/api/creative-assets/presets/{preset_id}")
    assert res_del.status_code == 200


def test_api_upload_svg_lifecycle():
    # 1. Upload valid SVG code
    valid_svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#000"/></svg>'
    res = client.post("/api/creative-assets/upload-svg", json={
        "title": "API Solid Black Box",
        "svg_content": valid_svg,
        "tags": "box, black, solid"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    svg_id = data["id"]

    # 2. List uploaded SVGs
    res_list = client.get("/api/creative-assets/uploaded-svgs")
    assert res_list.status_code == 200
    assert any(s["id"] == svg_id for s in res_list.json()["svgs"])

    # 3. Update metadata via PUT
    put_res = client.put(f"/api/creative-assets/uploaded-svgs/{svg_id}", json={
        "title": "API Solid Black Box Renamed",
        "category": "Halftone Dots",
        "author": "MasterMangaka",
        "tags": "box, black, solid, updated"
    })
    assert put_res.status_code == 200
    res_list_after = client.get("/api/creative-assets/uploaded-svgs")
    updated_item = next(s for s in res_list_after.json()["svgs"] if s["id"] == svg_id)
    assert updated_item["title"] == "API Solid Black Box Renamed"
    assert updated_item["category"] == "Halftone Dots"
    assert updated_item["author"] == "MasterMangaka"
    assert "updated" in updated_item["tag_list"]

    # 4. Reject invalid SVG
    bad_res = client.post("/api/creative-assets/upload-svg", json={
        "title": "Broken XML",
        "svg_content": "not an svg at all"
    })
    assert bad_res.status_code == 400

    # 5. Clean up
    del_res = client.delete(f"/api/creative-assets/uploaded-svgs/{svg_id}")
    assert del_res.status_code == 200


def test_api_tags_and_universal_search():
    # 1. Tag Aggregation
    res_tags = client.get("/api/creative-assets/tags")
    assert res_tags.status_code == 200
    tag_data = res_tags.json()
    assert tag_data["status"] == "success"
    assert tag_data["total_tags"] > 0
    tag_names = [t["tag"] for t in tag_data["tags"]]
    assert "shonen" in tag_names
    assert "halftone" in tag_names

    # 2. Universal Search - keyword query
    res_search = client.get("/api/creative-assets/search?q=lightning")
    assert res_search.status_code == 200
    search_data = res_search.json()
    assert search_data["status"] == "success"
    assert search_data["total_results"] > 0

    # 3. Universal Search - tag filter
    res_tag_search = client.get("/api/creative-assets/search?tag=halftone")
    assert res_tag_search.status_code == 200
    assert res_tag_search.json()["total_results"] > 0

    # 4. Universal Search - Backgrounds source
    res_bg_search = client.get("/api/creative-assets/search?source=backgrounds")
    assert res_bg_search.status_code == 200
    assert res_bg_search.json()["total_results"] > 0


def test_database_backgrounds_crud():
    conn = get_workspace_connection()

    bg_data = {
        "title": "DB Test Cyber Skyline",
        "svg_content": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#000"/></svg>',
        "category": "Urban",
        "tags": "db_test, city, skyline",
        "author": "TestStudio"
    }
    bg_id = save_uploaded_background(conn, bg_data)
    assert bg_id.startswith("bg_")

    item = get_uploaded_background_by_id(conn, bg_id)
    assert item is not None
    assert item["title"] == "DB Test Cyber Skyline"
    assert "skyline" in item["tag_list"]

    # Update Tags
    update_uploaded_background_tags(conn, bg_id, "db_test, cyberpunk, night")
    updated = get_uploaded_background_by_id(conn, bg_id)
    assert "cyberpunk" in updated["tag_list"]

    # Delete
    delete_uploaded_background(conn, bg_id)
    assert get_uploaded_background_by_id(conn, bg_id) is None

    conn.close()


def test_api_manga_backgrounds_lifecycle():
    # 1. Upload valid background SVG
    valid_bg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#111"/><circle cx="400" cy="200" r="80" fill="#fff"/></svg>'
    res = client.post("/api/creative-assets/backgrounds/upload", json={
        "title": "API Test Moon Over Desert",
        "category": "Sky/Cosmic",
        "svg_content": valid_bg,
        "tags": "api_test, moon, desert, night"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    bg_id = data["id"]

    # 2. List backgrounds
    res_list = client.get("/api/creative-assets/backgrounds")
    assert res_list.status_code == 200
    assert any(b["id"] == bg_id for b in res_list.json()["backgrounds"])

    # 3. Rename and update metadata via PUT /backgrounds/{bg_id}
    res_rename = client.put(f"/api/creative-assets/backgrounds/{bg_id}", json={
        "title": "API Test Renamed Solar Eclipse",
        "category": "Abstract",
        "author": "LegendaryMangaka",
        "tags": "api_test, eclipse, renamed"
    })
    assert res_rename.status_code == 200
    res_verify = client.get("/api/creative-assets/backgrounds")
    renamed_item = next(b for b in res_verify.json()["backgrounds"] if b["id"] == bg_id)
    assert renamed_item["title"] == "API Test Renamed Solar Eclipse"
    assert renamed_item["category"] == "Abstract"
    assert renamed_item["author"] == "LegendaryMangaka"

    # 4. Update tags
    res_put = client.put(f"/api/creative-assets/backgrounds/{bg_id}/tags", json={"tags": "api_test, fantasy, celestial"})
    assert res_put.status_code == 200

    # 5. Clean up
    del_res = client.delete(f"/api/creative-assets/backgrounds/{bg_id}")
    assert del_res.status_code == 200

