"""
Concept Forge & Trope Combinator API Routes
"""
import json
from fastapi import APIRouter, Body
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional

from engines.concept_forge import (
    get_forge_trope_catalog,
    synthesize_concept_playbook
)
from db.db_workspace import archive_blueprints
from server.utils import sanitize_for_json

router = APIRouter(tags=["Concept Forge"])


class SynthesizeConceptRequest(BaseModel):
    trope_slugs: List[str]
    angle_spark: Optional[str] = ""
    format_pref: Optional[str] = "manga"


class SaveForgedConceptRequest(BaseModel):
    title: str
    badge: Optional[str] = "TROPE FORGE MASTER CONCEPT"
    logline: str
    premise: str
    format: dict
    playbook: dict
    trope_stack: List[dict]
    comps: Optional[List[dict]] = []
    kdp_keywords: Optional[List[str]] = []
    angle_spark: Optional[str] = ""
    export_markdown: Optional[str] = ""


@router.get("/api/concept-forge/tropes")
async def get_forge_tropes_endpoint():
    try:
        catalog = get_forge_trope_catalog()
        return sanitize_for_json({
            "success": True,
            **catalog
        })
    except Exception as e:
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})


@router.post("/api/concept-forge/synthesize")
async def synthesize_concept_endpoint(req: SynthesizeConceptRequest):
    try:
        playbook = synthesize_concept_playbook(
            trope_slugs=req.trope_slugs,
            angle_spark=req.angle_spark or "",
            format_pref=req.format_pref or "manga"
        )
        return sanitize_for_json(playbook)
    except Exception as e:
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})


@router.post("/api/concept-forge/save-to-vault")
async def save_forged_concept_to_vault_endpoint(req: SaveForgedConceptRequest):
    try:
        fmt = req.format
        fmt_label = f"{fmt.get('label', 'Manga Tankobon')} • {fmt.get('trim', '5\" x 7.5\"')} • {fmt.get('pages', '192 Pages')}"
        
        # Strategy text summaries
        pb = req.playbook
        cliche = pb.get("cliche_trap", "")[:120]
        craving = pb.get("niche_craving", "")[:150]
        strategy_summary = f"Rule: Avoid '{cliche}...' ➔ Deliver: '{craving}...'"

        bp = {
            "badge": req.badge or "TROPE FORGE MASTER CONCEPT",
            "title": req.title,
            "premise": f"{req.logline}\n\n{req.premise}",
            "format": fmt_label,
            "price": fmt.get("list_price", "$12.99 – $14.99"),
            "est_royalty": fmt.get("net_royalty", "$3.94 – $5.14 Net Royalty / Unit"),
            "target_velocity": fmt.get("velocity", "Rank 40–90 in Manga"),
            "strategy": strategy_summary,
            "notes": json.dumps({
                "source": "concept_forge",
                "playbook": req.playbook,
                "trope_stack": req.trope_stack,
                "comps": req.comps,
                "kdp_keywords": req.kdp_keywords,
                "angle_spark": req.angle_spark,
                "export_markdown": req.export_markdown
            })
        }

        saved_count = archive_blueprints("trope_forge", [bp])
        return {"success": True, "saved_count": saved_count, "title": req.title}
    except Exception as e:
        return JSONResponse(status_code=500, content={"success": False, "error": str(e)})
