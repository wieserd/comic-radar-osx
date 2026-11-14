"""
Series Bible & Imprint Studio REST API Routes (server/routes/series_bible.py)
Supports the 11-module narrative suite: Concept Dossier, Character Bible,
Relationships, Worldbuilding, Politics, Magic, Story Structure, Season Arcs,
Chapter Outline, Romance Progression, and Visual Direction.
"""
import os
import time
import base64
from fastapi import APIRouter, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from core.config import BASE_DIR

from db.db_series_bible import (
    save_series_bible,
    get_series_bible,
    list_series_bibles,
    clone_series_bible,
    delete_series_bible,
    update_series_cover,
    seed_default_series_bible_if_empty
)
from db.db_pipeline import (
    get_project_pipeline,
    update_project_pipeline,
    toggle_pipeline_deliverable,
    get_pipeline_overview
)
from engines.series_bible_engine import (
    synthesize_concept_core,
    synthesize_character_bible,
    synthesize_relationships,
    synthesize_worldbuilding,
    synthesize_political_system
)
from engines.series_bible_magic_engine import synthesize_magic_system
from engines.series_bible_plot_engine import (
    synthesize_story_structure,
    synthesize_season_arcs,
    synthesize_chapter_outline,
    synthesize_romance_progression,
    synthesize_visual_direction
)
from server.utils import sanitize_for_json

router = APIRouter(prefix="/api/series-bible", tags=["Series Bible"])


class SaveSeriesBibleRequest(BaseModel):
    slug: Optional[str] = None
    title: str
    logline: Optional[str] = ""
    premise: Optional[str] = ""
    setting: Optional[str] = ""
    conflict: Optional[str] = ""
    themes: Optional[List[Dict[str, Any]]] = []
    demographics: Optional[Dict[str, Any]] = {}
    tropes: Optional[List[str]] = []
    format_profile: Optional[Dict[str, Any]] = {}
    buyer_psychology: Optional[Dict[str, Any]] = {}
    module_data: Optional[Dict[str, Any]] = {}
    cover_image: Optional[str] = ""


class SynthesizeConceptRequest(BaseModel):
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    spark: Optional[str] = ""
    format_pref: Optional[str] = "manga"


class SynthesizeCharacterBibleRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    logline: Optional[str] = ""
    premise: Optional[str] = ""


class SaveCharacterBibleRequest(BaseModel):
    slug: str
    cast: List[Dict[str, Any]]


class SynthesizeRelationshipsRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    cast: Optional[List[Dict[str, Any]]] = []


class SaveRelationshipsRequest(BaseModel):
    slug: str
    relationships: List[Dict[str, Any]]


class SynthesizeWorldbuildingRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    setting: Optional[str] = ""


class SaveWorldbuildingRequest(BaseModel):
    slug: str
    worldbuilding: Dict[str, Any]


class SynthesizePoliticalSystemRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    cast: Optional[List[Dict[str, Any]]] = []
    worldbuilding: Optional[Dict[str, Any]] = {}


class SavePoliticalSystemRequest(BaseModel):
    slug: str
    political_system: Dict[str, Any]


class SynthesizeMagicSystemRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    setting: Optional[str] = ""


class SaveMagicSystemRequest(BaseModel):
    slug: str
    magic_system: Dict[str, Any]


class SynthesizeStoryStructureRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    logline: Optional[str] = ""
    premise: Optional[str] = ""


class SaveStoryStructureRequest(BaseModel):
    slug: str
    story_structure: Dict[str, Any]


class SynthesizeSeasonArcsRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    structure: Optional[Dict[str, Any]] = {}


class SaveSeasonArcsRequest(BaseModel):
    slug: str
    season_arcs: Dict[str, Any]


class SynthesizeChapterOutlineRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    premise: Optional[str] = ""


class SaveChapterOutlineRequest(BaseModel):
    slug: str
    chapter_outline: Dict[str, Any]


class SynthesizeRomanceProgressionRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []


class SaveRomanceProgressionRequest(BaseModel):
    slug: str
    romance_progression: Dict[str, Any]


class SynthesizeVisualDirectionRequest(BaseModel):
    slug: Optional[str] = ""
    title: Optional[str] = ""
    tropes: Optional[List[str]] = []
    setting: Optional[str] = ""


class SaveVisualDirectionRequest(BaseModel):
    slug: str
    visual_direction: Dict[str, Any]


class CreateProjectRequest(BaseModel):
    title: str
    logline: Optional[str] = ""
    tropes: Optional[List[str]] = []
    format_profile: Optional[Dict[str, Any]] = None
    target_demographic: Optional[str] = ""
    tone: Optional[str] = ""
    auto_forge: Optional[bool] = True


class CloneProjectRequest(BaseModel):
    slug: str
    new_title: Optional[str] = None


class UpdatePipelineRequest(BaseModel):
    slug: str
    stage: Optional[int] = None
    status: Optional[str] = None
    deliverables: Optional[Dict[str, Any]] = None
    blockers: Optional[List[Dict[str, Any]]] = None
    next_action: Optional[str] = None
    action_note: Optional[str] = ""


class ToggleDeliverableRequest(BaseModel):
    slug: str
    stage: int
    deliverable_id: str
    done: bool


@router.get("/pipeline/overview")
async def pipeline_overview_endpoint():
    """Returns portfolio-wide pipeline distribution and active blockers."""
    seed_default_series_bible_if_empty()
    overview = get_pipeline_overview()
    return sanitize_for_json({"success": True, "overview": overview})


@router.get("/pipeline/{slug}")
async def get_pipeline_endpoint(slug: str):
    """Returns the 8-stage pipeline status and deliverables for a project."""
    seed_default_series_bible_if_empty()
    pipeline = get_project_pipeline(slug)
    return sanitize_for_json({"success": True, "pipeline": pipeline})


@router.post("/pipeline/update")
async def update_pipeline_endpoint(req: UpdatePipelineRequest):
    """Updates project pipeline stage, status, or records a transition."""
    pipeline = update_project_pipeline(
        slug=req.slug,
        stage=req.stage,
        status=req.status,
        deliverables=req.deliverables,
        blockers=req.blockers,
        next_action=req.next_action,
        action_note=req.action_note or ""
    )
    return sanitize_for_json({"success": True, "pipeline": pipeline})


@router.post("/pipeline/deliverable/toggle")
async def toggle_deliverable_endpoint(req: ToggleDeliverableRequest):
    """Toggles deliverable completion state."""
    pipeline = toggle_pipeline_deliverable(
        slug=req.slug,
        stage_num=req.stage,
        deliverable_id=req.deliverable_id,
        done=req.done
    )
    return sanitize_for_json({"success": True, "pipeline": pipeline})


@router.get("/list")
async def list_bibles_endpoint():
    """Returns all saved Series Bibles."""
    seed_default_series_bible_if_empty()
    bibles = list_series_bibles()
    return sanitize_for_json({"success": True, "bibles": bibles})


@router.get("/get/{slug}")
async def get_bible_endpoint(slug: str):
    """Retrieves a single Series Bible by slug."""
    seed_default_series_bible_if_empty()
    bible = get_series_bible(slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{slug}' not found."})
    return sanitize_for_json({"success": True, "bible": bible})


@router.post("/save")
async def save_bible_endpoint(req: SaveSeriesBibleRequest):
    """Saves or updates a Series Bible."""
    data = req.dict()
    saved = save_series_bible(data)
    return sanitize_for_json({"success": True, "bible": saved})


@router.post("/synthesize")
async def synthesize_concept_endpoint(req: SynthesizeConceptRequest):
    """Synthesizes a complete Module 1 Concept & Narrative Core dossier."""
    result = synthesize_concept_core(
        title=req.title,
        tropes=req.tropes,
        spark=req.spark,
        format_pref=req.format_pref
    )
    return sanitize_for_json({"success": True, "concept": result})


@router.post("/character-bible/synthesize")
async def synthesize_cast_endpoint(req: SynthesizeCharacterBibleRequest):
    """Synthesizes Module 2 Primary Cast cards for a Series Bible."""
    cast = synthesize_character_bible(
        title=req.title or "",
        tropes=req.tropes or [],
        logline=req.logline or "",
        premise=req.premise or ""
    )
    return sanitize_for_json({"success": True, "cast": cast})


@router.post("/character-bible/save")
async def save_cast_endpoint(req: SaveCharacterBibleRequest):
    """Saves or updates the Character Bible cast list inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["character_bible"] = req.cast
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "cast": req.cast})


@router.post("/relationships/synthesize")
async def synthesize_relationships_endpoint(req: SynthesizeRelationshipsRequest):
    """Synthesizes Module 3 relational matrix pairs and betrayal triggers."""
    rels = synthesize_relationships(
        title=req.title or "",
        tropes=req.tropes or [],
        cast=req.cast or []
    )
    return sanitize_for_json({"success": True, "relationships": rels})


@router.post("/relationships/save")
async def save_relationships_endpoint(req: SaveRelationshipsRequest):
    """Saves or updates the Relational Matrix pairs inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["relationships"] = req.relationships
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "relationships": req.relationships})


@router.post("/worldbuilding/synthesize")
async def synthesize_worldbuilding_endpoint(req: SynthesizeWorldbuildingRequest):
    """Synthesizes Module 4 Worldbuilding & Statecraft Atlas."""
    wb = synthesize_worldbuilding(
        title=req.title or "",
        tropes=req.tropes or [],
        setting=req.setting or ""
    )
    return sanitize_for_json({"success": True, "worldbuilding": wb})


@router.post("/worldbuilding/save")
async def save_worldbuilding_endpoint(req: SaveWorldbuildingRequest):
    """Saves or updates the Worldbuilding Atlas inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["worldbuilding"] = req.worldbuilding
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "worldbuilding": req.worldbuilding})


@router.post("/political-system/synthesize")
async def synthesize_political_system_endpoint(req: SynthesizePoliticalSystemRequest):
    """Synthesizes Module 5 Political System, Treaties, and Court Factions."""
    politics = synthesize_political_system(
        title=req.title or "",
        tropes=req.tropes or [],
        cast=req.cast or [],
        worldbuilding=req.worldbuilding or {}
    )
    return sanitize_for_json({"success": True, "political_system": politics})


@router.post("/political-system/save")
async def save_political_system_endpoint(req: SavePoliticalSystemRequest):
    """Saves or updates the Political System inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["political_system"] = req.political_system
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "political_system": req.political_system})


@router.post("/magic-system/synthesize")
async def synthesize_magic_system_endpoint(req: SynthesizeMagicSystemRequest):
    """Synthesizes Module 6 Magic System & Power Constraints."""
    magic = synthesize_magic_system(
        title=req.title or "",
        tropes=req.tropes or [],
        setting=req.setting or ""
    )
    return sanitize_for_json({"success": True, "magic_system": magic})


@router.post("/magic-system/save")
async def save_magic_system_endpoint(req: SaveMagicSystemRequest):
    """Saves or updates the Magic System inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["magic_system"] = req.magic_system
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "magic_system": req.magic_system})


@router.post("/story-structure/synthesize")
async def synthesize_story_structure_endpoint(req: SynthesizeStoryStructureRequest):
    """Synthesizes Module 7 Story Structure (4-Act Framework)."""
    structure = synthesize_story_structure(
        title=req.title or "",
        tropes=req.tropes or [],
        logline=req.logline or "",
        premise=req.premise or ""
    )
    return sanitize_for_json({"success": True, "story_structure": structure})


@router.post("/story-structure/save")
async def save_story_structure_endpoint(req: SaveStoryStructureRequest):
    """Saves or updates the Story Structure inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["story_structure"] = req.story_structure
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "story_structure": req.story_structure})


@router.post("/season-arcs/synthesize")
async def synthesize_season_arcs_endpoint(req: SynthesizeSeasonArcsRequest):
    """Synthesizes Module 8 Season-by-Season Multi-Volume Roadmap."""
    arcs = synthesize_season_arcs(
        title=req.title or "",
        tropes=req.tropes or [],
        structure=req.structure or {}
    )
    return sanitize_for_json({"success": True, "season_arcs": arcs})


@router.post("/season-arcs/save")
async def save_season_arcs_endpoint(req: SaveSeasonArcsRequest):
    """Saves or updates the Season Arcs inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["season_arcs"] = req.season_arcs
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "season_arcs": req.season_arcs})


@router.post("/chapter-outline/synthesize")
async def synthesize_chapter_outline_endpoint(req: SynthesizeChapterOutlineRequest):
    """Synthesizes Module 9 Chapter-by-Chapter Beat Outline."""
    outline = synthesize_chapter_outline(
        title=req.title or "",
        tropes=req.tropes or [],
        premise=req.premise or ""
    )
    return sanitize_for_json({"success": True, "chapter_outline": outline})


@router.post("/chapter-outline/save")
async def save_chapter_outline_endpoint(req: SaveChapterOutlineRequest):
    """Saves or updates Chapter Outline inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["chapter_outline"] = req.chapter_outline
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "chapter_outline": req.chapter_outline})


@router.post("/romance-progression/synthesize")
async def synthesize_romance_progression_endpoint(req: SynthesizeRomanceProgressionRequest):
    """Synthesizes Module 10 Romance Trajectory & Slow-Burn Matrix."""
    romance = synthesize_romance_progression(
        title=req.title or "",
        tropes=req.tropes or []
    )
    return sanitize_for_json({"success": True, "romance_progression": romance})


@router.post("/romance-progression/save")
async def save_romance_progression_endpoint(req: SaveRomanceProgressionRequest):
    """Saves or updates Romance Progression inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["romance_progression"] = req.romance_progression
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "romance_progression": req.romance_progression})


@router.post("/visual-direction/synthesize")
async def synthesize_visual_direction_endpoint(req: SynthesizeVisualDirectionRequest):
    """Synthesizes Module 11 Visual & Art Direction Bible."""
    visuals = synthesize_visual_direction(
        title=req.title or "",
        tropes=req.tropes or [],
        setting=req.setting or ""
    )
    return sanitize_for_json({"success": True, "visual_direction": visuals})


@router.post("/visual-direction/save")
async def save_visual_direction_endpoint(req: SaveVisualDirectionRequest):
    """Saves or updates Visual Direction inside module_data_json."""
    bible = get_series_bible(req.slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Series Bible '{req.slug}' not found."})

    module_data = bible.get("module_data") or {}
    module_data["visual_direction"] = req.visual_direction
    bible["module_data"] = module_data

    saved = save_series_bible(bible)
    return sanitize_for_json({"success": True, "bible": saved, "visual_direction": req.visual_direction})


@router.post("/delete/{slug}")
async def delete_bible_endpoint(slug: str):
    """Deletes a Series Bible."""
    deleted = delete_series_bible(slug)
    return {"success": deleted}


@router.post("/projects/clone")
async def clone_project_endpoint(req: CloneProjectRequest):
    """Duplicates an existing project into a new branch."""
    cloned = clone_series_bible(req.slug, req.new_title)
    if not cloned:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Failed to clone project '{req.slug}'"})
    return sanitize_for_json({"success": True, "project": cloned})


@router.post("/projects/create")
async def create_project_endpoint(req: CreateProjectRequest):
    """Creates a new Project, optionally auto-forging all 11 modules with consistent lore."""
    title = (req.title or "Untitled Project").strip()
    tropes = req.tropes or ["Fantasy", "Action"]
    logline = req.logline or f"An epic narrative exploring character development in {title}."

    # 1. Base concept dossier
    core = synthesize_concept_core(title=title, tropes=tropes)
    if req.logline:
        core["logline"] = req.logline

    module_data = {}
    if req.auto_forge:
        # Synthesize remaining 10 modules
        module_data["character_bible"] = synthesize_character_bible(title=title, tropes=tropes, premise=core.get("premise", ""))
        module_data["relationships"] = synthesize_relationships(title=title, tropes=tropes, cast=module_data["character_bible"])
        module_data["worldbuilding"] = synthesize_worldbuilding(title=title, tropes=tropes, setting=core.get("setting", ""))
        module_data["political_system"] = synthesize_political_system(title=title, tropes=tropes)
        module_data["magic_system"] = synthesize_magic_system(title=title, tropes=tropes)
        module_data["story_structure"] = synthesize_story_structure(title=title, tropes=tropes, logline=core.get("logline", ""), premise=core.get("premise", ""))
        module_data["season_arcs"] = synthesize_season_arcs(title=title, tropes=tropes, structure=module_data["story_structure"])
        module_data["chapter_outline"] = synthesize_chapter_outline(title=title, tropes=tropes, premise=core.get("premise", ""))
        module_data["romance_progression"] = synthesize_romance_progression(title=title, tropes=tropes)
        module_data["visual_direction"] = synthesize_visual_direction(title=title, tropes=tropes, setting=core.get("setting", ""))

    fmt = req.format_profile or {
        "label": "Manga Tankobon (Softcover)",
        "trim": '5" x 7.5" Tankobon Trim',
        "pages": "192–208 Pages",
        "price": "$12.99 – $14.99"
    }

    project_payload = {
        "title": title,
        "logline": core.get("logline", logline),
        "premise": core.get("premise", ""),
        "setting": core.get("setting", ""),
        "conflict": core.get("conflict", ""),
        "themes": core.get("themes", []),
        "demographics": {
            "target_demographic": req.target_demographic or "Comic & Manga Readers",
            "tone_corridor": req.tone or "Commercial High-Engagement",
            "primary_platforms": "Amazon KDP & Webtoon"
        },
        "tropes": tropes,
        "format_profile": fmt,
        "buyer_psychology": core.get("buyer_psychology", {}),
        "module_data": module_data
    }

    saved = save_series_bible(project_payload)
    return sanitize_for_json({"success": True, "project": saved})


@router.post("/{slug}/cover")
async def upload_project_cover_endpoint(slug: str, request: Request):
    """Uploads and associates a cover image for a series project without external multipart dependencies."""
    bible = get_series_bible(slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Project '{slug}' not found."})

    content_type = request.headers.get("content-type", "").lower()
    filename_header = request.headers.get("x-filename", "cover.jpg")

    ext = ".jpg"
    contents = b""

    if "application/json" in content_type:
        try:
            body_json = await request.json()
            b64_str = body_json.get("image_base64", "")
            filename_header = body_json.get("filename", filename_header)
            if "," in b64_str:
                header_part, data_part = b64_str.split(",", 1)
                if "image/png" in header_part:
                    ext = ".png"
                elif "image/webp" in header_part:
                    ext = ".webp"
                elif "image/gif" in header_part:
                    ext = ".gif"
                contents = base64.b64decode(data_part)
            else:
                contents = base64.b64decode(b64_str)
        except Exception as e:
            return JSONResponse(status_code=400, content={"success": False, "error": f"Invalid base64 payload: {str(e)}"})
    else:
        # Raw binary body stream
        if "png" in content_type:
            ext = ".png"
        elif "webp" in content_type:
            ext = ".webp"
        elif "gif" in content_type:
            ext = ".gif"
        elif "jpeg" in content_type or "jpg" in content_type:
            ext = ".jpg"
        else:
            ext = os.path.splitext(filename_header)[1].lower() or ".jpg"

        contents = await request.body()

    if not contents:
        return JSONResponse(status_code=400, content={"success": False, "error": "No image data received."})

    if len(contents) > 10 * 1024 * 1024:
        return JSONResponse(status_code=400, content={"success": False, "error": "Image file exceeds 10MB limit."})

    upload_dir = os.path.join(BASE_DIR, "static", "uploads", "covers")
    os.makedirs(upload_dir, exist_ok=True)

    timestamp = int(time.time())
    safe_slug = "".join(c for c in slug if c.isalnum() or c in "-_")
    filename = f"{safe_slug}_{timestamp}{ext}"
    dest_path = os.path.join(upload_dir, filename)

    with open(dest_path, "wb") as f:
        f.write(contents)

    cover_url = f"/static/uploads/covers/{filename}"
    update_series_cover(slug, cover_url)

    return {"success": True, "slug": slug, "cover_image": cover_url}


@router.delete("/{slug}/cover")
async def delete_project_cover_endpoint(slug: str):
    """Removes the cover image for a series project."""
    bible = get_series_bible(slug)
    if not bible:
        return JSONResponse(status_code=404, content={"success": False, "error": f"Project '{slug}' not found."})

    update_series_cover(slug, "")
    return {"success": True, "slug": slug, "cover_image": ""}
