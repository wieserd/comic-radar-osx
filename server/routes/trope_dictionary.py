"""
Trope Dictionary Routes (Deep Analysis > Trope Dictionary)
"""
from fastapi import APIRouter, Query, Body
from fastapi.responses import JSONResponse

from trope_dictionary import search_tropes, get_trope_dossier, resolve_trope, refresh_trope_examples
from db_trope_dictionary import (
    list_search_misses, set_miss_status, save_user_trope, accept_trope, dismiss_trope, merge_trope,
)
from server.utils import sanitize_for_json

router = APIRouter(tags=["Trope Dictionary"])


def _err(status: int, msg: str):
    return JSONResponse(status_code=status, content={"success": False, "error": msg})


@router.get("/api/trope-dictionary")
async def trope_dictionary_search(q: str = Query(""), category: str = Query(None), log: int = Query(0)):
    # log=1 only on explicit submits (Enter / button), so live typing doesn't fill the Requested queue.
    return sanitize_for_json({"success": True, **search_tropes(q, category, log_miss=bool(log))})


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
