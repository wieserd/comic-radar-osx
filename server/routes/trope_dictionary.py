"""
Trope Dictionary Routes (Deep Analysis > Trope Dictionary)
"""
from fastapi import APIRouter, Query, Body
from fastapi.responses import JSONResponse

from tropes.trope_dictionary import search_tropes, get_trope_dossier, resolve_trope, refresh_trope_examples, find_duplicates
from db.db_trope_dictionary import (
    list_search_misses, set_miss_status, save_user_trope, accept_trope, dismiss_trope, merge_trope,
    ignore_duplicate, link_as_pairing,
)
from tropes.trope_import import preview_import, commit_import, export_trope, import_template, ImportLimitError
from server.utils import sanitize_for_json

router = APIRouter(tags=["Trope Dictionary"])


def _err(status: int, msg: str):
    return JSONResponse(status_code=status, content={"success": False, "error": msg})


@router.get("/api/trope-dictionary")
async def trope_dictionary_search(q: str = Query(""), category: str = Query(None), log: int = Query(0),
                                  type: str = Query(None), genre: str = Query(None), audience: str = Query(None),
                                  show: str = Query(None)):
    # log=1 only on explicit submits (Enter / button), so live typing doesn't fill the Requested queue.
    genres = [g.strip() for g in (genre or "").split(",") if g.strip()]
    return sanitize_for_json({"success": True, **search_tropes(q, category, log_miss=bool(log), trope_type=type,
                                                               genres=genres, audience=audience, show=show)})


@router.get("/api/trope-dictionary/duplicates")
async def trope_dictionary_duplicates():
    return sanitize_for_json({"success": True, "pairs": find_duplicates()})


@router.post("/api/trope-dictionary/duplicates/resolve")
async def trope_dictionary_duplicate_resolve(payload: dict = Body(...)):
    """payload: {"slug": user/discovered trope, "other": built-in trope, "action": "merge|keep|pair"}."""
    slug, other, action = payload.get("slug", ""), payload.get("other", ""), payload.get("action")
    if action == "merge":
        ok = merge_trope(slug, other)
    elif action == "keep":
        ok = ignore_duplicate(slug, other)
    elif action == "pair":
        ok = link_as_pairing(slug, other)
    else:
        return _err(400, "action must be merge, keep or pair.")
    return {"success": ok}


@router.post("/api/trope-dictionary")
async def trope_dictionary_create(payload: dict = Body(...)):
    try:
        trope = save_user_trope(payload)
    except ValueError as e:
        return _err(400, str(e))
    return sanitize_for_json({"success": True, "dossier": get_trope_dossier(trope["slug"])})


@router.get("/api/trope-dictionary/resolve")
async def trope_dictionary_resolve(name: str = Query(...)):
    slug = resolve_trope(name)
    dossier = get_trope_dossier(slug) if slug else None
    if not dossier:
        return _err(404, f"No dictionary entry for '{name}'.")
    return sanitize_for_json({"success": True, "dossier": dossier})


@router.get("/api/trope-dictionary/misses")
async def trope_dictionary_misses(status: str = Query("open")):
    return sanitize_for_json({"success": True, "misses": list_search_misses(status)})


@router.post("/api/trope-dictionary/misses/status")
async def trope_dictionary_miss_status(payload: dict = Body(...)):
    ok = set_miss_status(payload.get("term", ""), payload.get("status", "dismissed"))
    return {"success": ok}


@router.post("/api/trope-dictionary/refresh-examples")
async def trope_dictionary_refresh_examples():
    return sanitize_for_json({"success": True, **refresh_trope_examples()})


@router.post("/api/trope-dictionary/import/preview")
async def trope_dictionary_import_preview(payload: dict = Body(...)):
    """payload: {"files": [{"filename": str, "content": str}]}. Validates only; nothing is saved."""
    try:
        return sanitize_for_json({"success": True, **preview_import(payload.get("files") or [])})
    except ImportLimitError as e:
        return _err(400, str(e))


@router.post("/api/trope-dictionary/import/commit")
async def trope_dictionary_import_commit(payload: dict = Body(...)):
    """payload: {"files": [...], "policy": "skip|overwrite|fill|copy", "overrides": {row_id: policy}}."""
    try:
        result = commit_import(payload.get("files") or [], payload.get("policy") or "skip", payload.get("overrides") or {})
    except ImportLimitError as e:
        return _err(400, str(e))
    return sanitize_for_json({"success": True, **result})


@router.get("/api/trope-dictionary/import/template")
async def trope_dictionary_import_template():
    return JSONResponse(content=import_template(),
                        headers={"Content-Disposition": 'attachment; filename="trope-template.json"'})


@router.get("/api/trope-dictionary/{slug}/export")
async def trope_dictionary_export(slug: str):
    data = export_trope(slug)
    if not data:
        return _err(404, f"Trope '{slug}' not found.")
    return JSONResponse(content=data, headers={"Content-Disposition": f'attachment; filename="{slug}.json"'})


@router.post("/api/trope-dictionary/{slug}/review")
async def trope_dictionary_review(slug: str, payload: dict = Body(...)):
    action = payload.get("action")
    if action == "accept":
        ok = accept_trope(slug)
    elif action == "dismiss":
        ok = dismiss_trope(slug)
    elif action == "merge":
        ok = merge_trope(slug, payload.get("target_slug", ""))
    else:
        return _err(400, "action must be accept, dismiss or merge.")
    return {"success": ok}


@router.get("/api/trope-dictionary/{slug}")
async def trope_dictionary_detail(slug: str):
    dossier = get_trope_dossier(slug)
    if not dossier:
        return _err(404, f"Trope '{slug}' not found.")
    return sanitize_for_json({"success": True, "dossier": dossier})


@router.put("/api/trope-dictionary/{slug}")
async def trope_dictionary_update(slug: str, payload: dict = Body(...)):
    try:
        save_user_trope(payload, slug=slug)
    except ValueError as e:
        return _err(400, str(e))
    return sanitize_for_json({"success": True, "dossier": get_trope_dossier(slug)})
