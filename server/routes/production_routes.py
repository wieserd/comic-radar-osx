"""
Comic Radar OS - Production & Story Handoff REST API (server/routes/production_routes.py)
Implements Phase 4 of the COMIC OS Publishing Operating System Restructure.
Endpoints for:
1. Fetching canonical Cast & Locations from Series Bible for story attribution.
2. Saving Story Scenes and running Continuity Checks.
3. Creating Art & Production Jobs from approved Chapters/Scripts.
4. Page-level lifecycle tracking (Thumbnails -> Inks -> Tones -> Lettering -> QA -> Approved).
5. Preflight audit checklist verification.
"""
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from db.db_production import (
    save_story_scene,
    get_story_scene,
    list_story_scenes,
    create_production_job_from_chapter,
    get_production_job,
    list_production_jobs,
    update_page_status,
    toggle_production_check,
    validate_story_continuity,
    get_storyboard_page_panels,
    save_storyboard_panel,
    delete_storyboard_panel,
    get_storyboard_manifest
)
from db.db_series_bible import get_series_bible
from server.routes.radar import sanitize_for_json

router = APIRouter(prefix="/api/production", tags=["Production & Story Architecture"])


# ============================================================================
# Pydantic Request Models
# ============================================================================

class StorySceneRequest(BaseModel):
    scene_id: Optional[str] = None
    project_slug: str = "rewrite-the-gallows"
    chapter_num: str = "CH 1"
    scene_title: str = "Opening Hook"
    cast: List[str] = Field(default_factory=list)
    location_id: Optional[str] = ""
    location_name: Optional[str] = ""
    dramatic_goal: Optional[str] = ""
    scene_turn: Optional[str] = ""
    cliffhanger: Optional[str] = ""
    page_target: int = 20
    script_text: Optional[str] = ""
    status: Optional[str] = "Draft"


class CreateProductionJobRequest(BaseModel):
    project_slug: str
    chapter_num: str
    chapter_title: str
    page_count: int = 20
    cast: Optional[List[str]] = None
    location_name: Optional[str] = ""


class UpdatePageStatusRequest(BaseModel):
    page_id: str
    status: str  # Thumbnails, Pencils, Inks, Tones, Lettering, Editorial Review, Approved
    editorial_notes: Optional[str] = None
    approved_by: Optional[str] = None
    screentones: Optional[List[str]] = None


class ToggleChecklistRequest(BaseModel):
    project_slug: str
    job_id: str
    task_id: str
    done: bool


class ContinuityCheckRequest(BaseModel):
    project_slug: str
    scene_data: Dict[str, Any]


class StoryboardPanelRequest(BaseModel):
    panel_id: Optional[str] = None
    project_slug: str = "rewrite-the-gallows"
    chapter_num: str = "CH 1"
    page_number: int = 1
    panel_number: int = 1
    shot_type: str = "Medium Shot"
    characters: List[str] = Field(default_factory=list)
    character_emotion: Optional[str] = ""
    dialogue: Optional[str] = ""
    visual_description: Optional[str] = ""
    location_note: Optional[str] = ""
    sketch_image_data: Optional[str] = ""
    notes: Optional[str] = ""


class DeleteStoryboardPanelRequest(BaseModel):
    panel_id: str


# ============================================================================
# 1. Canonical Entity References (Stage 05 -> Stage 06 Handoff)
# ============================================================================

@router.get("/entities/{slug}")
async def get_canonical_entities(slug: str):
    """
    Returns canonical Cast and Locations from the Series Bible for auto-complete
    and linking inside Chapter Outlines, Scripts, and Production Breakdown.
    """
    bible = get_series_bible(slug)
    if not bible:
        return sanitize_for_json({
            "success": False,
            "cast": [],
            "locations": [],
            "message": f"Series Bible '{slug}' not found"
        })

    module_data = bible.get("module_data") or {}
    cast_records = module_data.get("character_bible") or []
    location_records = module_data.get("worldbuilding") or []

    cast_names = []
    for c in cast_records:
        if isinstance(c, dict) and c.get("name"):
            cast_names.append({
                "name": c.get("name"),
                "role": c.get("role", "Cast"),
                "archetype": c.get("archetype", "")
            })

    loc_names = []
    for loc in location_records:
        if isinstance(loc, dict) and loc.get("name"):
            loc_names.append({
                "name": loc.get("name"),
                "type": loc.get("type", "Location")
            })

    return sanitize_for_json({
        "success": True,
        "project_slug": slug,
        "cast": cast_names,
        "locations": loc_names
    })


# ============================================================================
# 2. Story Scenes & Continuity Checks
# ============================================================================

@router.post("/scene/save")
async def save_scene_endpoint(req: StorySceneRequest):
    """Saves a story scene and validates continuity against canonical Series Bible."""
    warnings = validate_story_continuity(req.project_slug, {
        "cast": req.cast,
        "location_name": req.location_name
    })

    payload = req.model_dump()
    payload["continuity_warnings"] = warnings

    saved = save_story_scene(payload)
    return sanitize_for_json({
        "success": True,
        "scene": saved,
        "continuity_warnings": warnings
    })


@router.get("/scenes/{slug}")
async def list_scenes_endpoint(slug: str, chapter_num: Optional[str] = None):
    """Lists story scenes for a project with optional chapter filter."""
    scenes = list_story_scenes(slug, chapter_num)
    return sanitize_for_json({"success": True, "scenes": scenes, "count": len(scenes)})


@router.post("/continuity-check")
async def check_continuity_endpoint(req: ContinuityCheckRequest):
    """Runs continuity verification between a story breakdown and the canonical Series Bible."""
    warnings = validate_story_continuity(req.project_slug, req.scene_data)
    return sanitize_for_json({
        "success": True,
        "has_warnings": len(warnings) > 0,
        "warnings": warnings
    })


# ============================================================================
# 3. Production Jobs & Page Tracking (Stage 06 -> Stage 07 Handoff)
# ============================================================================

@router.post("/job/create")
async def create_job_endpoint(req: CreateProductionJobRequest):
    """
    Creates an Art & Production Job from an approved Chapter/Script.
    Breaks down the target pages into individual production tracking records,
    marks Stage 06 deliverable done, and advances the project pipeline into Stage 07.
    """
    job = create_production_job_from_chapter(
        slug=req.project_slug,
        chapter_num=req.chapter_num,
        chapter_title=req.chapter_title,
        page_count=req.page_count,
        cast=req.cast,
        location_name=req.location_name or ""
    )
    return sanitize_for_json({
        "success": True,
        "job": job,
        "message": f"Production Job '{job.get('job_id')}' created with {job.get('total_pages')} tracking pages."
    })


@router.get("/jobs/{slug}")
async def list_jobs_endpoint(slug: str):
    """Lists all active production jobs and their progress for a project."""
    jobs = list_production_jobs(slug)
    return sanitize_for_json({"success": True, "jobs": jobs, "count": len(jobs)})


@router.get("/job/{job_id}")
async def get_job_endpoint(job_id: str):
    """Retrieves full details for a production job, its pages, and checklist."""
    job = get_production_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Production job not found")
    return sanitize_for_json({"success": True, "job": job})


@router.post("/page/status")
async def update_page_status_endpoint(req: UpdatePageStatusRequest):
    """Updates status and asset assignments for an individual comic page."""
    valid_statuses = [
        "Thumbnails", "Pencils", "Inks", "Tones",
        "Lettering", "Editorial Review", "Approved"
    ]
    if req.status not in valid_statuses:
        raise HTTPException(status_code=400, detail=f"Invalid status. Choose from: {valid_statuses}")

    updated = update_page_status(
        page_id=req.page_id,
        status=req.status,
        editorial_notes=req.editorial_notes,
        approved_by=req.approved_by,
        screentones=req.screentones
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Page not found")
    return sanitize_for_json({"success": True, "page": updated})


@router.post("/checklist/toggle")
async def toggle_checklist_endpoint(req: ToggleChecklistRequest):
    """Toggles completion state of a production checklist item."""
    success = toggle_production_check(
        project_slug=req.project_slug,
        job_id=req.job_id,
        task_id=req.task_id,
        done=req.done
    )
    return sanitize_for_json({"success": success})


# ============================================================================
# 5. Manga Storyboard & Panel Planner (Nemuri / ネーム)
# ============================================================================

@router.get("/storyboard/page/{slug}/{chapter_num}/{page_num}")
async def get_storyboard_page_endpoint(slug: str, chapter_num: str, page_num: int):
    """Retrieves all panel breakdowns and sketches for a specific page."""
    panels = get_storyboard_page_panels(
        project_slug=slug,
        chapter_num=chapter_num,
        page_number=page_num
    )
    return sanitize_for_json({
        "success": True,
        "project_slug": slug,
        "chapter_num": chapter_num,
        "page_number": page_num,
        "panel_count": len(panels),
        "panels": panels
    })


@router.post("/storyboard/panel/save")
async def save_storyboard_panel_endpoint(req: StoryboardPanelRequest):
    """Saves or updates a storyboard panel including notes, dialogue, and sketch."""
    saved = save_storyboard_panel(req.model_dump())
    return sanitize_for_json({
        "success": True,
        "panel": saved,
        "message": f"Panel {saved.get('panel_number')} on Page {saved.get('page_number')} saved."
    })


@router.post("/storyboard/panel/delete")
async def delete_storyboard_panel_endpoint(req: DeleteStoryboardPanelRequest):
    """Deletes a storyboard panel by panel_id."""
    deleted = delete_storyboard_panel(req.panel_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Panel not found")
    return sanitize_for_json({"success": True, "panel_id": req.panel_id})


@router.get("/storyboard/manifest/{slug}")
async def get_storyboard_manifest_endpoint(slug: str, chapter_num: Optional[str] = None):
    """Returns manga-wide storyboard completion stats across up to 200 pages."""
    manifest = get_storyboard_manifest(slug, chapter_num)
    return sanitize_for_json({"success": True, "manifest": manifest})

