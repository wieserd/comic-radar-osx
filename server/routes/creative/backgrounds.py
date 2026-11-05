"""
Comic Radar OS - Creative Assets: Manga Backgrounds Router
server/routes/creative/backgrounds.py
"""

import base64
from fastapi import APIRouter, HTTPException, Query, Response
from typing import Optional

from engines.screentone_svg import sanitize_user_svg
from db.db_screentones import (
    get_assets_connection,
    save_uploaded_background,
    get_uploaded_backgrounds,
    get_uploaded_background_by_id,
    update_uploaded_background,
    update_uploaded_background_tags,
    delete_uploaded_background,
)
from server.routes.creative.schemas import (
    UploadBackgroundRequest,
    UpdateBackgroundMetadataRequest,
    UpdateTagsRequest,
)

router = APIRouter()


@router.get("/backgrounds/{bg_id}/preview.svg")
async def get_manga_background_preview_svg(bg_id: str):
    """Streams the raw vector SVG directly for native browser rendering and caching."""
    conn = get_assets_connection()
    bg = get_uploaded_background_by_id(conn, bg_id)
    conn.close()
    if not bg or not bg.get("svg_content"):
        raise HTTPException(status_code=404, detail="Background SVG not found.")
    return Response(
        content=bg["svg_content"],
        media_type="image/svg+xml",
        headers={"Cache-Control": "public, max-age=86400"}
    )


@router.post("/backgrounds/upload")
async def upload_manga_background(req: UploadBackgroundRequest):
    """
    Validates, sanitizes, and persists user-uploaded or pasted Manga Background SVG with tags.
    """
    clean_svg, err = sanitize_user_svg(req.svg_content)
    if err:
        raise HTTPException(status_code=400, detail=f"SVG Validation Failed: {err}")

    try:
        conn = get_assets_connection()
        data = req.model_dump() if hasattr(req, "model_dump") else req.dict()
        data["svg_content"] = clean_svg

        bg_id = save_uploaded_background(conn, data)
        preview_url = f"/api/creative-assets/backgrounds/{bg_id}/preview.svg"
        conn.close()
        return {
            "status": "success",
            "id": bg_id,
            "title": req.title,
            "preview_url": preview_url,
            "preview_data_uri": preview_url,
            "message": "Manga background SVG saved successfully."
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/backgrounds")
async def list_manga_backgrounds(
    tag: Optional[str] = Query(None),
    category: Optional[str] = Query(None)
):
    """Lists all manga backgrounds, optionally filtered by tag or category."""
    try:
        conn = get_assets_connection()
        bgs = get_uploaded_backgrounds(conn, tag=tag, category=category)
        conn.close()
        return {"status": "success", "count": len(bgs), "backgrounds": bgs}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/backgrounds/{bg_id}")
async def update_background_metadata_route(bg_id: str, req: UpdateBackgroundMetadataRequest):
    """Updates title, category, author, and/or tags on an existing manga background."""
    try:
        conn = get_assets_connection()
        ok = update_uploaded_background(
            conn,
            bg_id=bg_id,
            title=req.title,
            category=req.category,
            author=req.author,
            tags=req.tags
        )
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"Background '{bg_id}' not found.")
        return {"status": "success", "message": "Background metadata updated successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/backgrounds/{bg_id}/tags")
async def update_background_tags(bg_id: str, req: UpdateTagsRequest):
    """Updates the tags on a manga background."""
    try:
        conn = get_assets_connection()
        ok = update_uploaded_background_tags(conn, bg_id, req.tags)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"Background '{bg_id}' not found.")
        return {"status": "success", "message": "Background tags updated successfully."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/backgrounds/{bg_id}")
async def delete_background_route(bg_id: str):
    """Deletes a manga background by ID."""
    try:
        conn = get_assets_connection()
        ok = delete_uploaded_background(conn, bg_id)
        conn.close()
        if not ok:
            raise HTTPException(status_code=404, detail=f"Background '{bg_id}' not found.")
        return {"status": "success", "message": f"Background '{bg_id}' deleted."}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
