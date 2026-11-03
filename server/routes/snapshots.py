"""
Forensic Snapshots Archive & Hypothesis Lab Routes
"""
import datetime
from fastapi import APIRouter, Query, Request
from fastapi.responses import JSONResponse

from db.database import (
    save_forensic_snapshot,
    get_forensic_snapshots,
    get_forensic_snapshot_by_id,
    delete_forensic_snapshot,
    update_snapshot_notes,
    toggle_snapshot_model,
    toggle_snapshot_cold_storage,
    get_snapshots_counts,
    get_forensic_snapshots_for_export,
    import_forensic_snapshots,
    save_book_hypothesis,
    get_book_hypotheses,
    get_book_hypothesis_by_id,
    update_book_hypothesis,
    delete_book_hypothesis
)
from server.models import ForensicSnapshotRequest, SnapshotNotesRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Snapshots & Hypotheses"])

@router.get("/api/snapshots")
async def get_snapshots_endpoint(
    asin: str = Query(None), 
    search: str = Query(None), 
    model_only: bool = Query(False),
    cold_storage: bool = Query(False),
    include_all: bool = Query(False)
):
    snaps = get_forensic_snapshots(asin=asin, search=search, model_only=model_only, cold_storage=cold_storage, include_all=include_all)
    counts = get_snapshots_counts()
    return sanitize_for_json({
        "success": True,
        "total_count": len(snaps),
        "counts": counts,
        "snapshots": snaps
    })

@router.post("/api/snapshots")
async def create_snapshot_endpoint(req: ForensicSnapshotRequest):
    asin = req.asin.strip().upper()
    if not asin:
        return JSONResponse(status_code=400, content={"success": False, "error": "ASIN erforderlich."})
    
    saved = save_forensic_snapshot(req.dict())
    return sanitize_for_json({"success": True, "snapshot": saved})

@router.get("/api/snapshots/export")
async def export_snapshots_endpoint(ids: str = Query(None)):
    id_list = []
    if ids:
        try:
            id_list = [int(x.strip()) for x in ids.split(",") if x.strip()]
        except Exception:
            id_list = []
    snaps = get_forensic_snapshots_for_export(id_list if id_list else None)
    export_payload = {
        "app": "Comic Radar",
        "export_type": "forensic_snapshots",
        "version": "1.0",
        "exported_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "count": len(snaps),
        "snapshots": snaps
    }
    return sanitize_for_json(export_payload)

@router.post("/api/snapshots/import")
async def import_snapshots_endpoint(req: Request):
    try:
        body = await req.json()
    except Exception:
        return JSONResponse(status_code=400, content={"success": False, "error": "Ungültiges JSON-Format."})
    
    if isinstance(body, list):
        snap_list = body
    elif isinstance(body, dict):
        if "snapshots" in body and isinstance(body["snapshots"], list):
            snap_list = body["snapshots"]
        else:
            snap_list = [body]
    else:
        return JSONResponse(status_code=400, content={"success": False, "error": "Ungültige Payload-Struktur."})

    res = import_forensic_snapshots(snap_list)
    counts = get_snapshots_counts()
    return sanitize_for_json({
        "success": res.get("success", True),
        "imported_count": res.get("imported_count", 0),
        "errors": res.get("errors", []),
        "counts": counts
    })

@router.get("/api/snapshots/{snapshot_id}")
async def get_snapshot_detail_endpoint(snapshot_id: int):
    item = get_forensic_snapshot_by_id(snapshot_id)
    if not item:
        return JSONResponse(status_code=404, content={"success": False, "error": "Snapshot nicht gefunden."})
    return sanitize_for_json({"success": True, "snapshot": item})

@router.post("/api/snapshots/{snapshot_id}/toggle-model")
async def toggle_snapshot_model_endpoint(snapshot_id: int):
    new_state = toggle_snapshot_model(snapshot_id)
    return {"success": True, "id": snapshot_id, "is_model": new_state}

@router.post("/api/snapshots/{snapshot_id}/toggle-cold-storage")
async def toggle_snapshot_cold_storage_endpoint(snapshot_id: int):
    new_state = toggle_snapshot_cold_storage(snapshot_id)
    counts = get_snapshots_counts()
    return {"success": True, "id": snapshot_id, "is_cold_storage": new_state, "counts": counts}

@router.delete("/api/snapshots/{snapshot_id}")
async def delete_snapshot_endpoint(snapshot_id: int):
    deleted = delete_forensic_snapshot(snapshot_id)
    return {"success": deleted, "id": snapshot_id}

@router.post("/api/snapshots/{snapshot_id}/notes")
async def update_snapshot_notes_endpoint(snapshot_id: int, req: SnapshotNotesRequest):
    updated = update_snapshot_notes(snapshot_id, req.notes)
    return {"success": updated, "id": snapshot_id}

@router.get("/api/hypotheses")
async def get_hypotheses_endpoint(status: str = Query(None), my_book_asin: str = Query(None)):
    hypotheses = get_book_hypotheses(status=status, my_book_asin=my_book_asin)
    return sanitize_for_json({
        "success": True,
        "total_count": len(hypotheses),
        "hypotheses": hypotheses
    })

@router.post("/api/hypotheses")
async def create_hypothesis_endpoint(request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    title = body.get("title", "").strip()
    if not title:
        return JSONResponse(status_code=400, content={"success": False, "error": "Hypothesis title is required."})
    saved = save_book_hypothesis(body)
    return sanitize_for_json({"success": True, "hypothesis": saved})

@router.get("/api/hypotheses/{hypothesis_id}")
async def get_hypothesis_detail_endpoint(hypothesis_id: int):
    item = get_book_hypothesis_by_id(hypothesis_id)
    if not item:
        return JSONResponse(status_code=404, content={"success": False, "error": "Hypothesis not found."})
    return sanitize_for_json({"success": True, "hypothesis": item})

@router.put("/api/hypotheses/{hypothesis_id}")
async def update_hypothesis_endpoint(hypothesis_id: int, request: Request):
    try:
        body = await request.json()
    except Exception:
        body = {}
    updated = update_book_hypothesis(hypothesis_id, body)
    if not updated:
        return JSONResponse(status_code=404, content={"success": False, "error": "Hypothesis not found."})
    return sanitize_for_json({"success": True, "hypothesis": updated})

@router.delete("/api/hypotheses/{hypothesis_id}")
async def delete_hypothesis_endpoint(hypothesis_id: int):
    deleted = delete_book_hypothesis(hypothesis_id)
    return {"success": deleted, "id": hypothesis_id}
