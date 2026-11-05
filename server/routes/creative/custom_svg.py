"""
Comic Radar OS - Creative Assets: User Custom Uploaded SVGs Router
server/routes/creative/custom_svg.py
"""

import base64
from fastapi import APIRouter, HTTPException, Query
from typing import Optional

from engines.screentone_svg import sanitize_user_svg
from db.db_screentones import (
    get_assets_connection,
    save_uploaded_svg,
    get_uploaded_svgs,
    update_uploaded_svg,
    update_uploaded_svg_tags,
    delete_uploaded_svg,
)
from server.routes.creative.schemas import (
    UploadSvgRequest,
    UpdateSvgMetadataRequest,
    UpdateTagsRequest,
)

router = APIRouter()


@router.post("/upload-svg")
async def upload_svg_screentone(req: UploadSvgRequest):
    """
    Validates, sanitizes, and persists user-uploaded or pasted SVG code with tags.
    """
    clean_svg, err = sanitize_user_svg(req.svg_content)
    if err:
        raise HTTPException(status_code=400, detail=f"SVG Validation Failed: {err}")

    try:
        conn = get_assets_connection()
        data = req.model_dump() if hasattr(req, "model_dump") else req.dict()
        data["svg_content"] = clean_svg

        # Create inline SVG data URI for instant client preview
        encoded_svg = base64.b64encode(clean_svg.encode("utf-8")).decode("utf-8")
        data["preview_data_uri"] = f"data:image/svg+xml;base64,{encoded_svg}"

        svg_id = save_uploaded_svg(conn, data)
        conn.close()
        return {
            "status": "success",
            "id": svg_id,
            "title": req.title,
            "preview_data_uri": data["preview_data_uri"],
            "message": "SVG screentone code saved successfully."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/uploaded-svgs")
async def list_uploaded_svgs(tag: Optional[str] = Query(None)):
    """Lists all user-uploaded SVG screentones, optionally filtered by tag."""
    try:
        conn = get_assets_connection()
        svgs = get_uploaded_svgs(conn, tag=tag)
        conn.close()
        return {"status": "success", "count": len(svgs), "svgs": svgs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/uploaded-svgs/{svg_id}")
async def update_uploaded_svg_metadata_route(svg_id: str, req: UpdateSvgMetadataRequest):
    """Updates title, category, author, and/or tags on an existing uploaded SVG screentone."""
    try:
        conn = get_assets_connection()
        ok = update_uploaded_svg(
            conn,
            svg_id=svg_id,
            title=req.title,
            category=req.category,
            author=req.author,
            tags=req.tags
        )
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"SVG '{svg_id}' not found.")
        return {"status": "success", "message": "SVG metadata updated successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/uploaded-svgs/{svg_id}/tags")
async def update_svg_tags(svg_id: str, req: UpdateTagsRequest):
    """Updates the tags on an uploaded SVG."""
    try:
        conn = get_assets_connection()
        ok = update_uploaded_svg_tags(conn, svg_id, req.tags)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"SVG '{svg_id}' not found.")
        return {"status": "success", "message": "SVG tags updated successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/uploaded-svgs/{svg_id}")
async def delete_uploaded_svg_route(svg_id: str):
    """Deletes an uploaded SVG by ID."""
    try:
        conn = get_assets_connection()
        ok = delete_uploaded_svg(conn, svg_id)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"SVG '{svg_id}' not found.")
        return {"status": "success", "message": f"SVG '{svg_id}' deleted."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
