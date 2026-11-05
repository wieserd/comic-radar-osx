"""
Comic Radar OS - Creative Assets: Screentones & Compound SFX Router
server/routes/creative/screentones.py
"""

import io
import base64
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse
from typing import Optional

from engines.screentone_generator import SCREENTONE_CATALOG, ScreentoneGenerator
from engines.fx_compositor import MangaCompositor
from db.db_screentones import (
    get_assets_connection,
    save_screentone_preset,
    get_screentone_presets,
    update_screentone_preset_tags,
    delete_screentone_preset,
)
from server.routes.creative.schemas import (
    ScreentoneCustomRequest,
    CompositeCustomRequest,
    SavePresetRequest,
    UpdateTagsRequest,
)

router = APIRouter()


@router.get("/screentones")
async def get_screentones_catalog():
    """
    Returns the full catalog of 22 comic and manga screentone patterns
    with descriptions, Japanese technical terminology, and pre-rendered preview paths.
    """
    catalog = []
    for pat_id, info in SCREENTONE_CATALOG.items():
        item = dict(info)
        item["preview_url"] = f"/static/assets/screentones/screentone_{pat_id}_transparent.png?v=20261105b"
        item["preview_1bit_url"] = f"/static/assets/screentones/screentone_{pat_id}_1bit.png?v=20261105b"
        item["download_url_rgba"] = f"/api/creative-assets/screentones/download/{pat_id}?mode=RGBA&size=2300"
        item["download_url_1bit"] = f"/api/creative-assets/screentones/download/{pat_id}?mode=1&size=2300"
        catalog.append(item)
    return {
        "status": "success",
        "total_patterns": len(catalog),
        "patterns": catalog
    }


@router.post("/screentones/generate")
async def generate_custom_screentone(req: ScreentoneCustomRequest):
    """
    Renders a custom screentone on the fly and returns a base64 Data URI PNG.
    """
    if req.pattern_id not in SCREENTONE_CATALOG:
        raise HTTPException(status_code=404, detail=f"Pattern '{req.pattern_id}' not found.")

    try:
        render_size = min(4096, max(128, req.size or 512))
        gen = ScreentoneGenerator(size=render_size, dpi=req.dpi or 300)
        img = gen.render_pattern(
            pattern_id=req.pattern_id,
            density=req.density,
            frequency=req.frequency,
            mode=req.mode or "RGBA"
        )
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        b64_str = base64.b64encode(buf.getvalue()).decode("utf-8")
        mime = "image/png"
        data_uri = f"data:{mime};base64,{b64_str}"

        return {
            "status": "success",
            "pattern_id": req.pattern_id,
            "mode": req.mode,
            "density": req.density,
            "frequency": req.frequency,
            "size": render_size,
            "data_uri": data_uri
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/screentones/download/{pattern_id}")
async def download_screentone_file(
    pattern_id: str,
    mode: str = Query("RGBA", pattern="^(RGBA|1)$"),
    size: int = Query(2300, ge=256, le=4096),
    dpi: int = Query(300, ge=72, le=1200),
    density: Optional[float] = None,
    frequency: Optional[int] = None
):
    """
    Dynamically renders and streams full print-resolution (default 2300x2300px @ 300 DPI)
    PNG screentones directly as file downloads.
    """
    if pattern_id not in SCREENTONE_CATALOG:
        raise HTTPException(status_code=404, detail=f"Pattern '{pattern_id}' not found.")

    try:
        gen = ScreentoneGenerator(size=size, dpi=dpi)
        img = gen.render_pattern(
            pattern_id=pattern_id,
            density=density,
            frequency=frequency,
            mode=mode
        )
        buf = io.BytesIO()
        img.save(buf, format="PNG", dpi=(dpi, dpi))
        buf.seek(0)

        filename = f"screentone_{pattern_id}_{size}px_{mode.lower()}.png"
        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/screentones/download-svg/{pattern_id}")
async def download_screentone_svg(
    pattern_id: str,
    density: Optional[float] = None,
    frequency: Optional[int] = None
):
    """
    Renders and streams pure scalable vector SVG screentone files
    with embedded seamless pattern fills.
    """
    if pattern_id not in SCREENTONE_CATALOG:
        raise HTTPException(status_code=404, detail=f"Pattern '{pattern_id}' not found.")

    try:
        gen = ScreentoneGenerator()
        svg_content = gen.render_svg(
            pattern_id=pattern_id,
            density=density,
            frequency=frequency
        )
        filename = f"screentone_{pattern_id}_vector.svg"
        return StreamingResponse(
            io.BytesIO(svg_content.encode("utf-8")),
            media_type="image/svg+xml",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/composite/generate")
async def generate_composite_screentone(req: CompositeCustomRequest):
    """
    Renders a live custom multi-layer compound screentone (e.g. lightning + starbursts + glass)
    and returns a base64 Data URI PNG for real-time live preview.
    """
    try:
        render_size = min(4096, max(128, req.size or 512))
        comp = MangaCompositor(size=render_size, dpi=req.dpi or 300)
        payload_data = req.model_dump() if hasattr(req, "model_dump") else req.dict()
        img = comp.render_custom_stack(payload_data)
        buf = io.BytesIO()
        img.save(buf, format="PNG")
        b64_str = base64.b64encode(buf.getvalue()).decode("utf-8")
        mime = "image/png"
        data_uri = f"data:{mime};base64,{b64_str}"

        return {
            "status": "success",
            "size": render_size,
            "mode": req.mode,
            "data_uri": data_uri
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/composite/download")
async def download_composite_screentone(req: CompositeCustomRequest):
    """
    Renders and streams high-resolution (default 2300x2300px @ 300/600 DPI)
    multi-layer compound manga scenes directly as file downloads.
    """
    try:
        render_size = min(4096, max(256, req.size or 2300))
        comp = MangaCompositor(size=render_size, dpi=req.dpi or 300)
        payload_data = req.model_dump() if hasattr(req, "model_dump") else req.dict()
        img = comp.render_custom_stack(payload_data)

        buf = io.BytesIO()
        img.save(buf, format="PNG", dpi=(req.dpi or 300, req.dpi or 300))
        buf.seek(0)

        filename = f"manga_composite_{render_size}px_{req.mode.lower()}.png"
        return StreamingResponse(
            buf,
            media_type="image/png",
            headers={"Content-Disposition": f'attachment; filename="{filename}"'}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# --- PRESETS MANAGEMENT ---

@router.post("/presets")
async def save_custom_preset(req: SavePresetRequest):
    """Saves or updates a customized Python screentone or SFX preset with tags."""
    try:
        conn = get_assets_connection()
        data = req.model_dump() if hasattr(req, "model_dump") else req.dict()
        if data.get("compound_config"):
            data["compound_config_json"] = data["compound_config"]

        preset_id = save_screentone_preset(conn, data)
        conn.close()
        return {"status": "success", "id": preset_id, "message": "Preset saved to Python library successfully."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/presets")
async def list_custom_presets(
    tag: Optional[str] = Query(None),
    category: Optional[str] = Query(None)
):
    """Lists saved Python screentone presets, optionally filtered by tag or category."""
    try:
        conn = get_assets_connection()
        presets = get_screentone_presets(conn, tag=tag, category=category)
        conn.close()
        return {"status": "success", "count": len(presets), "presets": presets}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/presets/{preset_id}/tags")
async def update_preset_tags(preset_id: str, req: UpdateTagsRequest):
    """Updates the tags on a saved Python preset."""
    try:
        conn = get_assets_connection()
        ok = update_screentone_preset_tags(conn, preset_id, req.tags)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"Preset '{preset_id}' not found.")
        return {"status": "success", "message": "Tags updated successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/presets/{preset_id}")
async def delete_preset(preset_id: str):
    """Deletes a custom Python preset by ID."""
    try:
        conn = get_assets_connection()
        ok = delete_screentone_preset(conn, preset_id)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"Preset '{preset_id}' not found.")
        return {"status": "success", "message": f"Preset '{preset_id}' deleted."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
