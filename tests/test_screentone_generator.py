"""
Unit Tests for Python Screentone Creator & Creative Assets API
tests/test_screentone_generator.py
"""

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from server import app
from engines.screentone_generator import (
    SCREENTONE_CATALOG,
    ScreentoneGenerator
)

client = TestClient(app)


def test_catalog_contains_at_least_20_patterns():
    assert len(SCREENTONE_CATALOG) >= 20
    assert len(SCREENTONE_CATALOG) == 36


def test_generator_renders_sample_patterns():
    gen = ScreentoneGenerator(size=128, dpi=300)

    # Test dots
    img_dot = gen.render_pattern("dot_screen_45", mode="1")
    assert isinstance(img_dot, Image.Image)
    assert img_dot.mode == "1"
    assert img_dot.size == (128, 128)

    # Test crosshatch
    img_kakeami = gen.render_pattern("crosshatch_kakeami_3way", mode="RGBA")
    assert isinstance(img_kakeami, Image.Image)
    assert img_kakeami.mode == "RGBA"
    assert img_kakeami.size == (128, 128)

    # Test organic texture
    img_sunago = gen.render_pattern("texture_sand_sunago", mode="RGBA")
    assert img_sunago.size == (128, 128)

    # Test dynamic FX
    img_burst = gen.render_pattern("fx_radial_burst", mode="1")
    assert img_burst.size == (128, 128)

    # Test Phase 1 impact & inking patterns
    img_uni = gen.render_pattern("fx_uni_flash", mode="1")
    assert img_uni.size == (128, 128)
    img_beta = gen.render_pattern("kakeami_beta_deep", mode="RGBA")
    assert img_beta.size == (128, 128)
    img_spat = gen.render_pattern("texture_ink_splatter", mode="RGBA")
    assert img_spat.size == (128, 128)
    img_arc = gen.render_pattern("fx_speed_arc", mode="1")
    assert img_arc.size == (128, 128)


def test_api_screentones_catalog():
    res = client.get("/api/creative-assets/screentones")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["total_patterns"] >= 20
    assert len(data["patterns"]) == 36
    first = data["patterns"][0]
    assert "id" in first
    assert "name" in first
    assert "preview_url" in first


def test_api_screentones_generate_custom():
    payload = {
        "pattern_id": "dot_screen_45",
        "density": 0.35,
        "frequency": 20,
        "mode": "RGBA",
        "size": 128
    }
    res = client.post("/api/creative-assets/screentones/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["data_uri"].startswith("data:image/png;base64,")


def test_api_screentones_download_high_res():
    res = client.get("/api/creative-assets/screentones/download/dot_screen_45?mode=RGBA&size=2300&dpi=300")
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert "attachment" in res.headers["content-disposition"]
    # Verify image dimensions
    import io
    img = Image.open(io.BytesIO(res.content))
    assert img.size == (2300, 2300)


def test_resolution_independent_dot_pitch():
    """Verify dot pitch in pixels is preserved between 512px preview and 2300px print export."""
    gen512 = ScreentoneGenerator(size=512)
    gen2300 = ScreentoneGenerator(size=2300)

    f512 = gen512._scale_frequency(24)
    f2300 = gen2300._scale_frequency(24)

    assert f512 == 24
    assert f2300 == 108

    pitch_512 = 512.0 / f512
    pitch_2300 = 2300.0 / f2300
    # Pitch difference should be negligible (< 0.05 px)
    assert abs(pitch_512 - pitch_2300) < 0.05

