"""
Comic Radar OS - Pipeline Routes & Cross-Stage Handoff Engine
server/routes/pipeline_routes.py
Implements Phase 3 of the COMIC OS Publishing Operating System Restructure.
Connects the first five stages in an end-to-end publishing pipeline:
01 Market Intelligence -> 02 Opportunity & Ideation -> 03 Concept Development
-> 04 Validation & Business Strategy -> 05 Series Development.
"""
import uuid
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field

from db.db_pipeline import (
    get_project_pipeline,
    update_project_pipeline,
    toggle_pipeline_deliverable,
    get_pipeline_overview,
    save_opportunity_report,
    get_opportunity_reports,
    get_opportunity_report,
    save_concept_candidate,
    get_concept_candidates,
    get_concept_candidate,
    update_candidate_status,
    save_publishing_blueprint,
    get_publishing_blueprint,
    PIPELINE_STAGES
)
from db.db_series_bible import save_series_bible, get_series_bible, slugify
from server.routes.radar import sanitize_for_json

router = APIRouter(prefix="/api/pipeline", tags=["Pipeline & Lifecycle Handoff"])


# ============================================================================
# Pydantic Request Models
# ============================================================================

class OpportunityReportRequest(BaseModel):
    report_id: Optional[str] = None
    project_slug: str = "market-intel-scan"
    title: str = "Commercial Market Opportunity"
    market: str = "Amazon US / Kindle Comics"
    genre: str = ""
    subgenre: str = ""
    target_reader: str = ""
    demand_indicators: str = ""
    competitor_set: str = ""
    pricing_benchmark: str = "$12.99 - $14.99"
    saturation_assessment: str = "Moderate"
    niche_gap: str = ""
    confidence_score: float = 85.0
    risks: str = ""
    creative_opportunity: str = ""
    evidence: Optional[Dict[str, Any]] = None
    status: str = "New"


class PromoteOpportunityRequest(BaseModel):
    report_id: Optional[str] = None
    project_slug: str = "greenfield-series"
    opportunity_title: str = "Market Opportunity"
    asin: Optional[str] = ""
    genre: Optional[str] = "Fantasy"
    subgenre: Optional[str] = "Action / Romance"
    niche_gap: Optional[str] = ""
    target_audience: Optional[str] = "Manga & Graphic Novel Readership"
    suggested_working_title: Optional[str] = None
    suggested_hook: Optional[str] = None


class ConceptCandidateRequest(BaseModel):
    candidate_id: Optional[str] = None
    opportunity_id: Optional[str] = ""
    project_slug: str = "ideation-draft"
    working_title: str
    logline: Optional[str] = ""
    premise: Optional[str] = ""
    genre: Optional[str] = "Fantasy"
    subgenres: Optional[str] = ""
    intended_audience: Optional[str] = ""
    core_hook: Optional[str] = ""
    main_conflict: Optional[str] = ""
    differentiation: Optional[str] = ""
    visual_direction: Optional[str] = ""
    evaluation_notes: Optional[str] = ""
    status: Optional[str] = "Candidate"


class PromoteCandidateRequest(BaseModel):
    candidate_id: str
    project_slug: str


class PromoteConceptToValidationRequest(BaseModel):
    project_slug: str
    concept_dossier: Dict[str, Any]
    action_note: Optional[str] = "Promoted 14-Section Concept Brief to Stage 04 Validation"


class CommercialGreenlightRequest(BaseModel):
    project_slug: str
    decision: str = "Approved"  # Approved, Needs Revision, On Hold, Rejected
    decision_rationale: str = "Commercial viability verified against comp benchmarks."
    approved_by: str = "Editorial Board"
    concept_dossier: Optional[Dict[str, Any]] = None
    strategy_pillars: Optional[Dict[str, Any]] = None
    financial_model: Optional[Dict[str, Any]] = None
    risk_register: Optional[List[Dict[str, Any]]] = None


# ============================================================================
# STAGE 01: Market Opportunity Reports
# ============================================================================

@router.get("/reports")
async def list_opportunity_reports(slug: Optional[str] = None, status: Optional[str] = None):
    """Lists saved Market Opportunity Reports (Stage 01 deliverable)."""
    reports = get_opportunity_reports(slug=slug, status=status)
    return sanitize_for_json({"success": True, "reports": reports, "count": len(reports)})


@router.post("/report")
async def create_opportunity_report(req: OpportunityReportRequest):
    """Saves or updates a Market Opportunity Report and completes Stage 01 deliverable."""
    saved = save_opportunity_report(req.model_dump())
    return sanitize_for_json({"success": True, "report": saved})


@router.post("/promote/opportunity-to-ideation")
async def promote_opportunity_to_ideation(req: PromoteOpportunityRequest):
    """
    Handoff Stage 01 -> Stage 02:
    Converts a Market Opportunity Report or telemetry alert into an Idea Candidate in Stage 02.
    Marks Stage 01 deliverable as complete and advances project pipeline to Stage 02.
    """
    slug = req.project_slug or slugify(req.opportunity_title)
    cand_id = f"cand-{uuid.uuid4().hex[:8]}"
    report_id = req.report_id or f"opp-{uuid.uuid4().hex[:8]}"

    # 1. Ensure the opportunity report exists
    opp_data = {
        "report_id": report_id,
        "project_slug": slug,
        "title": req.opportunity_title,
        "market": "Amazon US / Kindle Comics",
        "genre": req.genre or "Fantasy",
        "subgenre": req.subgenre or "",
        "target_reader": req.target_audience or "",
        "niche_gap": req.niche_gap or "",
        "creative_opportunity": req.suggested_hook or f"Address underserved niche in {req.genre}",
        "evidence": {"comp_asin": req.asin} if req.asin else {},
        "status": "Promoted"
    }
    save_opportunity_report(opp_data)

    # 2. Seed a new Concept Candidate for Stage 02 Ideation
    working_title = req.suggested_working_title or f"Project {req.opportunity_title[:30]}"
    cand_data = {
        "candidate_id": cand_id,
        "opportunity_id": report_id,
        "project_slug": slug,
        "working_title": working_title,
        "logline": f"An original {req.genre} narrative leveraging high-demand market signals.",
        "premise": f"Premise exploring {req.niche_gap or 'distinctive genre dynamics'} with sharp reader differentiation.",
        "genre": req.genre or "Fantasy",
        "subgenres": req.subgenre or "",
        "intended_audience": req.target_audience or "Manga & Graphic Novel Readership",
        "core_hook": req.suggested_hook or f"Subverts standard tropes in {req.genre}",
        "main_conflict": "Internal ideology vs systemic societal constraints",
        "differentiation": req.niche_gap or "Directly addresses unfulfilled reader appetite",
        "status": "Candidate"
    }
    candidate = save_concept_candidate(cand_data)

    # 3. Advance pipeline stage to Stage 02 and mark Stage 01 deliverable
    toggle_pipeline_deliverable(slug, 1, "market_opp_report", True)
    pipeline = update_project_pipeline(
        slug=slug,
        stage=2,
        status="In Progress",
        action_note=f"Handoff 01 ➔ 02: Promoted Opportunity '{req.opportunity_title[:40]}' to Candidate '{working_title}'"
    )

    return sanitize_for_json({
        "success": True,
        "project_slug": slug,
        "candidate": candidate,
        "pipeline": pipeline,
        "message": f"Opportunity promoted to Stage 02 Candidate: {working_title}"
    })


# ============================================================================
# STAGE 02: Concept Candidates & Ideation
# ============================================================================

@router.get("/candidates")
async def list_concept_candidates(slug: Optional[str] = None, opp_id: Optional[str] = None):
    """Lists Concept Candidates in Stage 02 Ideation."""
    cands = get_concept_candidates(slug=slug, opp_id=opp_id)
    return sanitize_for_json({"success": True, "candidates": cands, "count": len(cands)})


@router.post("/candidate")
async def create_concept_candidate(req: ConceptCandidateRequest):
    """Saves or updates a Concept Candidate in Stage 02."""
    saved = save_concept_candidate(req.model_dump())
    return sanitize_for_json({"success": True, "candidate": saved})


@router.post("/promote/candidate-to-concept")
async def promote_candidate_to_concept(req: PromoteCandidateRequest):
    """
    Handoff Stage 02 -> Stage 03:
    Selects a concept candidate and advances the project pipeline into Stage 03 Concept Development.
    Seeds the concept architecture parameters ready for Manga Genre Profile / Forge.
    """
    cand = get_concept_candidate(req.candidate_id)
    if not cand:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # 1. Update candidate status to Selected / Promoted
    updated_cand = update_candidate_status(
        req.candidate_id,
        status="Selected",
        notes=f"Selected for Stage 03 Concept Development on project '{req.project_slug}'"
    )

    # 2. Check off Stage 02 deliverable
    toggle_pipeline_deliverable(req.project_slug, 2, "concept_candidates", True)

    # 3. Advance pipeline to Stage 03
    pipeline = update_project_pipeline(
        slug=req.project_slug,
        stage=3,
        status="In Progress",
        action_note=f"Handoff 02 ➔ 03: Promoted Candidate '{cand.get('working_title')}' to Concept Development"
    )

    return sanitize_for_json({
        "success": True,
        "project_slug": req.project_slug,
        "candidate": updated_cand,
        "pipeline": pipeline,
        "message": f"Candidate '{cand.get('working_title')}' promoted to Stage 03 Concept Development"
    })


# ============================================================================
# STAGE 03: Concept Dossier Handoff to Validation
# ============================================================================

@router.post("/promote/concept-to-validation")
async def promote_concept_to_validation(req: PromoteConceptToValidationRequest):
    """
    Handoff Stage 03 -> Stage 04:
    Validates and promotes the 14-Section Concept Dossier into Stage 04 Validation & Strategy.
    Completes Stage 03 deliverable and advances pipeline to Stage 04.
    """
    slug = req.project_slug
    dossier = req.concept_dossier or {}
    title = dossier.get("title") or dossier.get("working_title") or slug

    # 1. Check off Stage 03 concept_dossier deliverable
    toggle_pipeline_deliverable(slug, 3, "concept_dossier", True)

    # 2. Advance pipeline to Stage 04
    pipeline = update_project_pipeline(
        slug=slug,
        stage=4,
        status="In Review",
        action_note=f"Handoff 03 ➔ 04: Concept Dossier for '{title}' submitted for Validation & Business Strategy"
    )

    return sanitize_for_json({
        "success": True,
        "project_slug": slug,
        "pipeline": pipeline,
        "message": f"Concept Dossier '{title}' promoted to Stage 04 Validation & Strategy"
    })


# ============================================================================
# STAGE 04 & 05: Commercial Greenlight & Series Bible Promotion
# ============================================================================

@router.post("/promote/commercial-greenlight")
async def commercial_greenlight_decision(req: CommercialGreenlightRequest):
    """
    Handoff Stage 04 -> Stage 05 (Commercial Greenlight Approval):
    Records the formal publishing decision, creates the Approved Publishing Blueprint,
    and if Approved:
    1. Completes Stage 04 deliverables (complete_strategy, kdp_financial_model, greenlight_approval).
    2. Seeds the canonical Series Bible in workspace.db (series_bibles table).
    3. Promotes project pipeline to Stage 05 Series Development with status Approved.
    """
    slug = req.project_slug
    dossier = req.concept_dossier or {}
    pillars = req.strategy_pillars or {}
    financials = req.financial_model or {}
    risks = req.risk_register or []

    # 1. Save Approved Publishing Blueprint
    blueprint_data = {
        "blueprint_id": f"bp-{uuid.uuid4().hex[:8]}",
        "project_slug": slug,
        "concept_dossier": dossier,
        "strategy_pillars": pillars,
        "financial_model": financials,
        "risk_register": risks,
        "decision": req.decision,
        "decision_rationale": req.decision_rationale,
        "approved_by": req.approved_by
    }
    saved_bp = save_publishing_blueprint(blueprint_data)

    if req.decision == "Approved":
        # 2. Seed / Upsert the Canonical Series Bible
        title = dossier.get("title") or dossier.get("working_title") or slug.replace("-", " ").title()
        logline = dossier.get("logline") or dossier.get("premise") or ""
        premise = dossier.get("premise") or logline
        setting = dossier.get("setting") or (dossier.get("sections") or {}).get("setting_and_worldbuilding", "")
        conflict = dossier.get("conflict") or (dossier.get("sections") or {}).get("core_conflict", "")

        themes_raw = dossier.get("themes") or dossier.get("central_themes") or ["Honor & Survival", "Systemic Rebellion"]
        themes = [{"title": f"Thematic Anchor {i+1}", "desc": t} if isinstance(t, str) else t for i, t in enumerate(themes_raw)]

        bible_payload = {
            "title": title,
            "slug": slug,
            "logline": logline,
            "premise": premise,
            "setting": setting,
            "conflict": conflict,
            "themes": themes,
            "demographics": dossier.get("demographics") or {
                "target_demographic": "Manga & Graphic Novel Readership",
                "tone_corridor": "High-Concept Dramatic",
                "primary_platforms": "Amazon KDP & Webtoon"
            },
            "tropes": dossier.get("tropes") or ["Strategic Playbook", "Commercial Breakout"],
            "format_profile": dossier.get("format_profile") or {
                "format": "Tankobon Paperback / Webtoon",
                "target_audience": "Global YA / Adult Readership"
            },
            "buyer_psychology": dossier.get("buyer_psychology") or {
                "why_it_sells": "Proven commercial hook with differentiated protagonist agency.",
                "cliche_trap": "Avoid repetitive plot beats; sustain high-stakes moral dilemmas.",
                "niche_craving": "Delivers genuine emotional stakes and authentic worldbuilding."
            },
            "module_data": dossier.get("module_data") or {
                "publishing_blueprint": saved_bp
            }
        }
        saved_bible = save_series_bible(bible_payload)

        # 3. Advance project pipeline to Stage 05 Series Development
        pipeline = update_project_pipeline(
            slug=slug,
            stage=5,
            status="Approved",
            action_note=f"Stage 04 ➔ Stage 05: Commercial Greenlight Approved! Canonical Series Bible Initialized."
        )

        return sanitize_for_json({
            "success": True,
            "decision": "Approved",
            "project_slug": slug,
            "series_bible": saved_bible,
            "blueprint": saved_bp,
            "pipeline": pipeline,
            "message": "Commercial Greenlight Approved! Canonical Series Bible Initialized in Stage 05."
        })

    elif req.decision == "Needs Revision":
        pipeline = update_project_pipeline(
            slug=slug,
            stage=3,
            status="Needs Revision",
            action_note=f"Returned to Stage 03 for revision: {req.decision_rationale}"
        )
        return sanitize_for_json({
            "success": True,
            "decision": "Needs Revision",
            "project_slug": slug,
            "blueprint": saved_bp,
            "pipeline": pipeline,
            "message": f"Project returned to Stage 03 for revision: {req.decision_rationale}"
        })

    else:
        pipeline = update_project_pipeline(
            slug=slug,
            status=req.decision,
            action_note=f"Project marked {req.decision}: {req.decision_rationale}"
        )
        return sanitize_for_json({
            "success": True,
            "decision": req.decision,
            "project_slug": slug,
            "blueprint": saved_bp,
            "pipeline": pipeline,
            "message": f"Project marked {req.decision}."
        })


@router.get("/blueprint/{slug}")
async def get_blueprint_for_project(slug: str):
    """Retrieves the latest Approved Publishing Blueprint for a project."""
    bp = get_publishing_blueprint(slug)
    if not bp:
        return sanitize_for_json({"success": False, "blueprint": None, "message": "No blueprint found"})
    return sanitize_for_json({"success": True, "blueprint": bp})
