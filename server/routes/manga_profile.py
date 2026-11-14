"""
Manga Genre Profile Generator API Router
server/routes/manga_profile.py

Exposes REST API endpoints for:
1. Taxonomy dimensions and searchable tags (/api/manga-profile/taxonomy)
2. Custom tag creation (/api/manga-profile/tags)
3. Soft consistency validation (/api/manga-profile/validate)
4. 14-Section Concept Generation (/api/manga-profile/generate)
5. Section 11.1 Markdown Export (/api/manga-profile/export)
6. Project Profile Persistence (/api/manga-profile/projects)
"""

from typing import Any, Dict, List, Optional
from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from engines.manga_profile_engine import (
    list_taxonomy_dimensions,
    list_taxonomy_tags,
    search_taxonomy,
    create_custom_tag,
    validate_manga_profile,
    generate_manga_concept,
    export_profile_markdown,
    save_manga_genre_profile,
    get_manga_genre_profile,
)

router = APIRouter(prefix="/api/manga-profile", tags=["Manga Genre Profile Generator"])


class CustomTagInput(BaseModel):
    dimension_id: str
    name: str
    definition: Optional[str] = ""
    synonyms: Optional[List[str]] = None
    group_id: Optional[str] = None
    slug: Optional[str] = None


class ProfileInput(BaseModel):
    project_id: Optional[str] = None
    title: Optional[str] = "Untitled Project"
    notes: Optional[str] = ""
    profile: Optional[Dict[str, Any]] = None
    concept: Optional[Dict[str, Any]] = None
    metadata: Optional[Dict[str, Any]] = None
    characters: Optional[List[Dict[str, Any]]] = None
    controls: Optional[Dict[str, Any]] = None


@router.get("/taxonomy")
async def get_taxonomy():
    """Returns all 5 primary and metadata taxonomy dimensions with their grouped tags."""
    try:
        dimensions = list_taxonomy_dimensions()
        all_tags = list_taxonomy_tags()
        return {
            "status": "success",
            "dimensions": dimensions,
            "tags": all_tags,
            "total_dimensions": len(dimensions),
            "total_tags": len(all_tags)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/taxonomy/search")
async def search_tags(
    q: Optional[str] = Query(None, description="Keyword search query"),
    query: Optional[str] = Query(None, description="Alternative keyword search query"),
    dimension: Optional[str] = Query(None, description="Optional dimension filter"),
    dimension_id: Optional[str] = Query(None, description="Alternative dimension filter")
):
    """Searches taxonomy terms across canonical names, synonyms, and definitions."""
    try:
        search_term = query if query is not None else (q or "")
        dim = dimension_id or dimension
        matches = search_taxonomy(query=search_term, dimension_id=dim)
        return matches
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/tags")
async def add_custom_tag(payload: CustomTagInput):
    """Registers and persists a user-defined custom classification tag."""
    try:
        tag = create_custom_tag(
            dimension_id=payload.dimension_id,
            name=payload.name,
            definition=payload.definition or "",
            synonyms=payload.synonyms,
            group_id=payload.group_id,
            slug=payload.slug
        )
        return {"status": "success", "tag": tag, "slug": tag["slug"]}
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/validate")
async def validate_profile_endpoint(payload: ProfileInput):
    """Evaluates a profile for soft creative tension, missing anchors, or audience advisories."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        val_result = validate_manga_profile(data)
        warnings = val_result.warnings if hasattr(val_result, "warnings") else val_result
        return {
            "status": "success",
            "valid": True,
            "warnings": warnings,
            "warning_count": len(warnings)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/generate")
async def generate_concept_endpoint(payload: ProfileInput):
    """Constructs a complete 14-section concept brief from a selected Manga Genre Profile."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        concept = generate_manga_concept(data, controls=payload.controls)
        return concept
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/export")
async def export_markdown_endpoint(payload: ProfileInput):
    """Generates concept brief and exports structured Markdown matching Section 11.1 specification."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        prof = data.get("profile") or {}
        if not data.get("title") or data.get("title") == "Untitled Project":
            if prof.get("title"):
                data["title"] = prof["title"]

        concept = data.get("concept")
        if not concept:
            concept = generate_manga_concept(data, controls=payload.controls)
        markdown_text = export_profile_markdown(data, concept)
        title = concept.get("working_title") or concept.get("title") or data.get("title") or "Manga Project"
        return {
            "status": "success",
            "title": title,
            "markdown": markdown_text,
            "filename": f"{title.lower().replace(' ', '_')}.md"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/projects")
async def save_project_endpoint(payload: ProfileInput, project_id: Optional[str] = Query(None)):
    """Saves or updates a Manga Genre Profile in the persistent workspace database."""
    try:
        data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
        pid = project_id or data.get("project_id")
        saved = save_manga_genre_profile(
            title_or_id=pid or data.get("title") or "Untitled Project",
            profile_dict=data.get("profile") or {},
            metadata_dict=data.get("metadata") or {},
            characters=data.get("characters") or [],
            notes=data.get("notes", ""),
            profile_id=pid,
            concept_data=data.get("concept")
        )
        return {"status": "success", "project": saved}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/projects/{project_id}")
async def get_project_endpoint(project_id: str):
    """Retrieves a previously saved Manga Genre Profile by ID."""
    try:
        project = get_manga_genre_profile(project_id)
        if not project:
            raise HTTPException(status_code=404, detail="Project not found")
        return {"status": "success", "project_id": project_id, "project": project, **project}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
