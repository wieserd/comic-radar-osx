"""
Unit Tests for Procedural Manga FX & Compound Compositor
tests/test_procedural_manga_fx.py
"""

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from server import app
from engines.screentone_catalog import SCREENTONE_CATALOG
from engines.fx_procedural_geometry import (
    render_lightning_cracks,
    render_voronoi_fractures,
    render_starburst,
    render_speed_lines,
    render_energy_aura
)
from engines.fx_noise_fields import (
    render_smoke_cloud,
    render_distressed_grunge,
    render_horror_tendrils,
    render_splatter_spray,
    render_organic_scales,
    render_organic_cells
)
from engines.fx_compositor import MangaCompositor, COMPOUND_PRESETS

client = TestClient(app)


def test_procedural_geometry_generators():
    # 1. Lightning
    img_l = render_lightning_cracks(size=256, count=6, line_width=4.0)
    assert isinstance(img_l, Image.Image)
    assert img_l.size == (256, 256)
    assert img_l.mode == "RGBA"

    # 2. Voronoi Fractures
    img_v = render_voronoi_fractures(size=256, sites=30, line_width=2.5)
    assert img_v.size == (256, 256)

    # 3. Starbursts
    img_sb = render_starburst(size=256, count=5)
    assert img_sb.size == (256, 256)

    # 4. Speed lines
    img_sl = render_speed_lines(size=256, count=40)
    assert img_sl.size == (256, 256)

    # 5. Energy Aura
    img_aura = render_energy_aura(size=256, strands=50, cutout_void=True)
    assert img_aura.size == (256, 256)


def test_procedural_noise_fields():
    # 1. Smoke
    img_smoke = render_smoke_cloud(size=256, seed=12)
    assert img_smoke.size == (256, 256)

    # 2. Grunge
    img_grunge = render_distressed_grunge(size=256, seed=24)
    assert img_grunge.size == (256, 256)

    # 3. Horror Tendrils
    img_horror = render_horror_tendrils(size=256, seed=36)
    assert img_horror.size == (256, 256)

    # 4. Splatter
    img_spat = render_splatter_spray(size=256, drops=300)
    assert img_spat.size == (256, 256)

    # 5. Organic Scales
    img_scales = render_organic_scales(size=256, step=30)
    assert img_scales.size == (256, 256)
    assert img_scales.mode == "RGBA"

    # 6. Organic Cells
    img_cells = render_organic_cells(size=256, seed=42)
    assert img_cells.size == (256, 256)
    assert img_cells.mode == "RGBA"


def test_compound_presets_compositor():
    comp = MangaCompositor(size=256, dpi=300)

    for pid in COMPOUND_PRESETS:
        img = comp.render_preset(pid)
        assert isinstance(img, Image.Image)
        assert img.size == (256, 256)
        assert img.mode == "RGBA"


def test_catalog_includes_compound_and_procedural_fx():
    assert len(SCREENTONE_CATALOG) == 36
    assert "preset_inazuma_flash" in SCREENTONE_CATALOG
    assert "preset_dimensional_shatter" in SCREENTONE_CATALOG
    assert "fx_lightning_cracks" in SCREENTONE_CATALOG
    assert "fx_voronoi_fracture" in SCREENTONE_CATALOG
    assert "texture_organic_scales" in SCREENTONE_CATALOG
    assert "texture_organic_cells" in SCREENTONE_CATALOG


def test_api_catalog_contains_compound_fx():
    res = client.get("/api/creative-assets/screentones")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["total_patterns"] >= 34

    # Verify Inazuma Flash preset metadata
    inazuma = next((p for p in data["patterns"] if p["id"] == "preset_inazuma_flash"), None)
    assert inazuma is not None
    assert inazuma["family"] == "Compound FX"
    assert "download_url_rgba" in inazuma


def test_api_composite_generate_live_preview():
    payload = {
        "background": "black",
        "enable_voronoi": True,
        "voronoi_sites": 30,
        "enable_lightning": True,
        "lightning_count": 8,
        "enable_starbursts": True,
        "starburst_count": 6,
        "size": 256,
        "mode": "RGBA"
    }
    res = client.post("/api/creative-assets/composite/generate", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "success"
    assert data["data_uri"].startswith("data:image/png;base64,")


def test_api_composite_download_high_res():
    payload = {
        "background": "black",
        "enable_voronoi": True,
        "voronoi_sites": 40,
        "enable_lightning": True,
        "lightning_count": 10,
        "size": 1024,
        "dpi": 300,
        "mode": "1"
    }
    res = client.post("/api/creative-assets/composite/download", json=payload)
    assert res.status_code == 200
    assert res.headers["content-type"] == "image/png"
    assert "attachment" in res.headers["content-disposition"]
    import io
    img = Image.open(io.BytesIO(res.content))
    assert img.size == (1024, 1024)

