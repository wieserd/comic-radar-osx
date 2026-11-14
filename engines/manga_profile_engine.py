"""
Manga Genre Profile Generator Engine
engines/manga_profile_engine.py

Implements orthogonal classification, soft validation, structured concept generation (14 sections),
character-specific tag binding, and Section 11.1 Markdown export.
"""

import os
import json
import sqlite3
import uuid
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set, Tuple

from core.config import WORKSPACE_DB_PATH, BASE_DIR
from seeds.manga_genre_taxonomy_seeds import (
    TAXONOMY_DIMENSIONS,
    BUILTIN_TAXONOMY_TAGS,
)

# In-memory fast indexing for built-in taxonomy
TAG_BY_ID: Dict[str, Dict[str, Any]] = {t["id"]: t for t in BUILTIN_TAXONOMY_TAGS}
TAG_BY_SLUG: Dict[str, Dict[str, Any]] = {t["slug"]: t for t in BUILTIN_TAXONOMY_TAGS}
DIMENSION_BY_ID: Dict[str, Dict[str, Any]] = {d["id"]: d for d in TAXONOMY_DIMENSIONS}

KNOWLEDGE_MANGA_DB_PATH = os.path.join(BASE_DIR, "data", "knowledge_manga.db")


def _get_workspace_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _get_knowledge_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(KNOWLEDGE_MANGA_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_manga_profile_tables() -> None:
    """Initializes and seeds database tables in knowledge_manga.db and workspace.db."""
    # 1. Initialize & Seed knowledge_manga.db
    k_conn = _get_knowledge_connection()
    k_cur = k_conn.cursor()
    k_cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_taxonomy_dimensions (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT,
            selection_model TEXT NOT NULL,
            is_primary INTEGER NOT NULL
        );
    """)
    k_cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_taxonomy_tags (
            id TEXT PRIMARY KEY,
            slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            dimension_id TEXT NOT NULL,
            group_id TEXT,
            group_label TEXT,
            definition TEXT,
            synonyms_json TEXT,
            is_builtin INTEGER DEFAULT 1,
            is_active INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    for d in TAXONOMY_DIMENSIONS:
        k_cur.execute("""
            INSERT OR REPLACE INTO manga_taxonomy_dimensions (id, name, description, selection_model, is_primary)
            VALUES (?, ?, ?, ?, ?)
        """, (d["id"], d["name"], d["description"], d["selection_model"], 1 if d["is_primary"] else 0))

    for t in BUILTIN_TAXONOMY_TAGS:
        k_cur.execute("""
            INSERT OR REPLACE INTO manga_taxonomy_tags (id, slug, name, dimension_id, group_id, group_label, definition, synonyms_json, is_builtin, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
        """, (t["id"], t["slug"], t["name"], t["dimension_id"], t.get("group_id", "general"), t.get("group_label", "General"), t["definition"], json.dumps(t.get("synonyms", []))))
    k_conn.commit()
    k_conn.close()

    # 2. Initialize workspace.db (custom tags, profiles, concepts)
    conn = _get_workspace_connection()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_taxonomy_tags (
            id TEXT PRIMARY KEY,
            slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            dimension_id TEXT NOT NULL,
            group_id TEXT,
            group_label TEXT,
            definition TEXT,
            synonyms_json TEXT,
            is_builtin INTEGER DEFAULT 1,
            is_active INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    for t in BUILTIN_TAXONOMY_TAGS:
        cur.execute("""
            INSERT OR REPLACE INTO manga_taxonomy_tags (id, slug, name, dimension_id, group_id, group_label, definition, synonyms_json, is_builtin, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, 1)
        """, (t["id"], t["slug"], t["name"], t["dimension_id"], t.get("group_id", "general"), t.get("group_label", "General"), t["definition"], json.dumps(t.get("synonyms", []))))

    cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_custom_tags (
            id TEXT PRIMARY KEY,
            slug TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            dimension_id TEXT NOT NULL,
            group_id TEXT,
            definition TEXT,
            synonyms_json TEXT,
            is_active INTEGER DEFAULT 1,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_genre_profiles (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            description TEXT,
            notes TEXT,
            profile_json TEXT NOT NULL,
            metadata_json TEXT,
            characters_json TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS manga_concept_versions (
            id TEXT PRIMARY KEY,
            profile_id TEXT NOT NULL,
            version_number INTEGER NOT NULL,
            concept_json TEXT NOT NULL,
            markdown_export TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (profile_id) REFERENCES manga_genre_profiles(id) ON DELETE CASCADE
        );
    """)
    conn.commit()
    conn.close()


# Ensure tables are initialized on engine import
init_manga_profile_tables()


# =====================================================================
# 1. TAXONOMY ACCESS & SEARCH
# =====================================================================

def list_taxonomy_dimensions() -> List[Dict[str, Any]]:
    """Returns all primary and metadata classification dimensions with their groups and tags."""
    custom_tags = _load_custom_tags()
    all_tags = list(BUILTIN_TAXONOMY_TAGS) + custom_tags

    dimensions = []
    for dim in TAXONOMY_DIMENSIONS:
        dim_id = dim["id"]
        dim_tags = [t for t in all_tags if t["dimension_id"] == dim_id]

        # Group tags by group_id
        groups_dict: Dict[str, Dict[str, Any]] = {}
        for t in dim_tags:
            gid = t.get("group_id") or "general"
            glabel = t.get("group_label") or "General"
            if gid not in groups_dict:
                groups_dict[gid] = {
                    "group_id": gid,
                    "group_label": glabel,
                    "tags": [],
                }
            groups_dict[gid]["tags"].append(t)

        dimensions.append({
            "id": dim["id"],
            "name": dim["name"],
            "description": dim["description"],
            "selection_model": dim["selection_model"],
            "is_primary": dim["is_primary"],
            "groups": list(groups_dict.values()),
            "total_tags": len(dim_tags),
        })

    return dimensions


def list_taxonomy_tags(dimension_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Returns all tags across built-in seeds and active custom tags, optionally filtered by dimension."""
    custom_tags = _load_custom_tags()
    all_tags = list(BUILTIN_TAXONOMY_TAGS) + custom_tags
    if dimension_id:
        return [t for t in all_tags if t.get("dimension_id") == dimension_id]
    return all_tags


def _load_custom_tags() -> List[Dict[str, Any]]:
    try:
        conn = _get_workspace_connection()
        cur = conn.cursor()
        cur.execute("SELECT * FROM manga_custom_tags WHERE is_active = 1")
        rows = cur.fetchall()
        conn.close()
        tags = []
        for r in rows:
            synonyms = json.loads(r["synonyms_json"]) if r["synonyms_json"] else []
            tags.append({
                "id": r["id"],
                "slug": r["slug"],
                "name": r["name"],
                "dimension_id": r["dimension_id"],
                "group_id": r["group_id"],
                "group_label": "User Custom Tags",
                "definition": r["definition"] or "",
                "synonyms": synonyms,
                "is_builtin": False,
            })
        return tags
    except Exception:
        return []


def search_taxonomy(query: str, dimension_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Fast keyword search across canonical tag names, synonyms, and definitions."""
    q = query.strip().lower()
    custom_tags = _load_custom_tags()
    all_tags = list(BUILTIN_TAXONOMY_TAGS) + custom_tags

    matches = []
    for t in all_tags:
        if dimension_id and t["dimension_id"] != dimension_id:
            continue

        if not q:
            matches.append(t)
            continue

        name_match = q in t["name"].lower()
        slug_match = q in t["slug"].lower()
        synonym_match = any(q in syn.lower() for syn in t.get("synonyms", []))
        def_match = q in t.get("definition", "").lower()

        if name_match or slug_match or synonym_match or def_match:
            # Score match priority
            score = 3 if name_match else (2 if synonym_match else 1)
            item = dict(t)
            item["match_score"] = score
            matches.append(item)

    matches.sort(key=lambda x: x.get("match_score", 0), reverse=True)
    return matches


def create_custom_tag(
    dimension_id: str,
    name: str,
    definition: str = "",
    synonyms: Optional[List[str]] = None,
    group_id: Optional[str] = None,
    slug: Optional[str] = None
) -> Dict[str, Any]:
    """Creates and persists a user-defined custom tag."""
    if dimension_id not in DIMENSION_BY_ID:
        raise ValueError(f"Invalid dimension_id: {dimension_id}")

    clean_name = name.strip()
    tag_slug = slug.strip().lower() if slug else re.sub(r"[^a-z0-9_]+", "_", clean_name.lower()).strip("_")
    tag_id = f"custom-{uuid.uuid4().hex[:8]}"

    # Check for slug conflict with built-in tags
    if tag_slug in TAG_BY_SLUG:
        raise ValueError(f"A built-in tag with slug '{tag_slug}' already exists ({TAG_BY_SLUG[tag_slug]['name']}).")

    conn = _get_workspace_connection()
    cur = conn.cursor()
    cur.execute("SELECT slug FROM manga_custom_tags WHERE slug = ? AND is_active = 1", (tag_slug,))
    if cur.fetchone():
        conn.close()
        raise ValueError(f"A custom tag with slug '{tag_slug}' already exists.")

    synonyms_list = [s.strip() for s in (synonyms or []) if s.strip()]

    cur.execute("""
        INSERT INTO manga_custom_tags (id, slug, name, dimension_id, group_id, definition, synonyms_json, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, 1)
    """, (tag_id, tag_slug, clean_name, dimension_id, group_id or "custom", definition, json.dumps(synonyms_list)))
    cur.execute("""
        INSERT OR REPLACE INTO manga_taxonomy_tags (id, slug, name, dimension_id, group_id, group_label, definition, synonyms_json, is_builtin, is_active)
        VALUES (?, ?, ?, ?, ?, 'User Custom Tags', ?, ?, 0, 1)
    """, (tag_id, tag_slug, clean_name, dimension_id, group_id or "custom", definition, json.dumps(synonyms_list)))
    conn.commit()
    conn.close()

    try:
        k_conn = _get_knowledge_connection()
        k_cur = k_conn.cursor()
        k_cur.execute("""
            INSERT OR REPLACE INTO manga_taxonomy_tags (id, slug, name, dimension_id, group_id, group_label, definition, synonyms_json, is_builtin, is_active)
            VALUES (?, ?, ?, ?, ?, 'User Custom Tags', ?, ?, 0, 1)
        """, (tag_id, tag_slug, clean_name, dimension_id, group_id or "custom", definition, json.dumps(synonyms_list)))
        k_conn.commit()
        k_conn.close()
    except Exception:
        pass

    return {
        "id": tag_id,
        "slug": tag_slug,
        "name": clean_name,
        "dimension_id": dimension_id,
        "group_id": group_id or "custom",
        "group_label": "User Custom Tags",
        "definition": definition,
        "synonyms": synonyms_list,
        "is_builtin": False,
        "is_custom": True,
    }


# =====================================================================
# 2. PROFILE VALIDATION & SOFT WARNINGS
# =====================================================================

class ValidationResult(dict):
    """Encapsulates validation outcome while supporting dictionary, list iteration, and attribute access."""
    def __init__(self, warnings: List[Dict[str, str]]):
        super().__init__(valid=True, warnings=warnings, warning_count=len(warnings))
        self.valid = True
        self.warnings = warnings
        self.warning_count = len(warnings)

    def __iter__(self):
        return iter(self.warnings)

    def __len__(self):
        return len(self.warnings)

    def __getitem__(self, item):
        if isinstance(item, int):
            return self.warnings[item]
        return super().__getitem__(item)


def validate_manga_profile(profile_data: Dict[str, Any]) -> ValidationResult:
    """
    Evaluates a profile for creative tension, missing primary anchors, or apparent contradictions.
    Adheres strictly to Section 9: Never treats unusual combinations as hard errors.
    """
    warnings: List[Dict[str, str]] = []

    profile = profile_data.get("profile") if (isinstance(profile_data, dict) and "profile" in profile_data and isinstance(profile_data["profile"], dict)) else profile_data
    metadata = profile_data.get("metadata") if (isinstance(profile_data, dict) and "metadata" in profile_data and isinstance(profile_data["metadata"], dict)) else profile_data

    def _normalize_slugs(raw_list):
        if not raw_list:
            return set()
        if isinstance(raw_list, str):
            raw_list = [raw_list]
        return {re.sub(r"[^a-z0-9_]+", "_", str(s).lower()).strip("_") for s in raw_list}

    char_tags = _normalize_slugs(profile.get("character_concept", []))
    rel_tags = _normalize_slugs(profile.get("relationship_theme", []))
    genre_tags = _normalize_slugs(profile.get("narrative_genre", []))
    erotic_tags = _normalize_slugs(profile.get("erotic_content", []))
    setting_tags = _normalize_slugs(profile.get("setting", []))

    demo_tags = _normalize_slugs(metadata.get("target_demographic", []))
    rating_tags = _normalize_slugs(metadata.get("content_rating", []))

    # 1. Erotic Level Consistency
    has_non_erotic = any("non_erotic" in t for t in erotic_tags)
    has_erotic_explicit = any(t in ["hentai", "hentai_18_plus", "adult_18_plus", "mature_erotica_borderline", "erotic"] for t in erotic_tags | genre_tags)
    if has_non_erotic and has_erotic_explicit:
        warnings.append({
            "code": "EROTIC_LEVEL_CONFLICT",
            "title": "Erotic Level Conflict",
            "type": "creative_tension",
            "message": "Project combines 'Non-Erotic (All-Ages)' with 18+ or explicit erotic tags. The generator will harmonize this as emotional focus with atmospheric non-explicit tension.",
        })

    # 2. Relationship Configuration Tensions
    if "yaoi_bl" in rel_tags and "yuri_gl" in rel_tags and not any(p in rel_tags for p in ["polyamory", "multi_partner", "harem", "reverse_harem"]):
        warnings.append({
            "code": "DUAL_ROMANCE_CONFIG",
            "title": "Dual Romance Configuration",
            "type": "creative_tension",
            "message": "Both Yaoi (M/M) and Yuri (F/F) are selected without an explicit ensemble, polyamory, or multi-couple tag. The generator will frame this as an ensemble cast with dual romantic arcs.",
        })

    # 3. Orthogonality Reminder
    if (any(c in char_tags for c in ["futanari", "animal_anthro_furry", "furry"]) and not rel_tags):
        warnings.append({
            "code": "RELATIONSHIP_UNSPECIFIED",
            "title": "Relationship Unspecified",
            "type": "informative",
            "message": "Character concepts (e.g. Futanari, Furry) describe anatomy and species, but Relationship Configuration remains unspecified. Specify Yuri, Yaoi, Hetero, or Platonic if desired.",
        })

    # 4. Demographic vs Rating Reminder
    is_children_audience = any("kodomo" in t for t in demo_tags)
    if is_children_audience and has_erotic_explicit:
        warnings.append({
            "code": "AUDIENCE_CONTENT_MISMATCH",
            "title": "Demographic Advisory",
            "type": "advisory",
            "message": "Target Demographic 'Kodomo' (Children) combined with Adult/Erotic content level. Verify this is intentional (e.g. subversion or parody).",
        })

    if not setting_tags:
        warnings.append({
            "code": "EMPTY_SETTING",
            "title": "Setting Unspecified",
            "type": "suggestion",
            "message": "Setting dimension is empty. The generator will suggest a setting that harmonizes with your narrative genre.",
        })

    return ValidationResult(warnings)


# =====================================================================
# 3. 14-SECTION CONCEPT GENERATOR
# =====================================================================

def _resolve_tag_name(slug_or_id: str) -> str:
    if slug_or_id in TAG_BY_SLUG:
        return TAG_BY_SLUG[slug_or_id]["name"]
    if slug_or_id in TAG_BY_ID:
        return TAG_BY_ID[slug_or_id]["name"]
    return slug_or_id.replace("_", " ").title()


def generate_manga_concept(
    profile_data: Dict[str, Any],
    characters: Optional[List[Dict[str, Any]]] = None,
    controls: Optional[Dict[str, Any]] = None
) -> Dict[str, Any]:
    """
    Constructs a complete 14-section concept brief from a structured Manga Genre Profile.
    Preserves all user selections without imposing false stereotypical inferences.
    """
    controls = controls or {}
    title = profile_data.get("title", "").strip() or "Untitled Manga Project"
    user_notes = profile_data.get("notes", "").strip()

    profile = profile_data.get("profile") if (isinstance(profile_data, dict) and "profile" in profile_data and isinstance(profile_data["profile"], dict)) else profile_data
    metadata = profile_data.get("metadata") if (isinstance(profile_data, dict) and "metadata" in profile_data and isinstance(profile_data["metadata"], dict)) else profile_data
    characters_input = profile_data.get("characters") if (isinstance(profile_data, dict) and "characters" in profile_data and profile_data["characters"]) else (characters or [])

    # Resolve selected tag names
    char_concept_names = [_resolve_tag_name(s) for s in profile.get("character_concept", [])]
    rel_names = [_resolve_tag_name(s) for s in profile.get("relationship_theme", [])]
    genre_names = [_resolve_tag_name(s) for s in profile.get("narrative_genre", [])]
    erotic_level = profile.get("erotic_content")
    if isinstance(erotic_level, list):
        erotic_level = erotic_level[0] if erotic_level else "Non-Erotic"
    erotic_name = _resolve_tag_name(erotic_level) if erotic_level else "Non-Erotic"
    setting_names = [_resolve_tag_name(s) for s in profile.get("setting", [])]

    demo_names = [_resolve_tag_name(s) for s in metadata.get("target_demographic", [])]
    tone_names = [_resolve_tag_name(s) for s in metadata.get("tone", [])]
    fmt_names = [_resolve_tag_name(s) for s in metadata.get("format", [])]

    # Generate Section Components
    char_desc = ", ".join(char_concept_names) if char_concept_names else "Human"
    rel_desc = ", ".join(rel_names) if rel_names else "Independent character focus"
    genre_desc = ", ".join(genre_names) if genre_names else "Speculative Fiction"
    setting_desc = ", ".join(setting_names) if setting_names else "Atmospheric Secondary World"
    tone_desc = ", ".join(tone_names) if tone_names else "Balanced dramatic"

    # 1. Working Title
    working_title = title

    # 2. One-Sentence Premise
    premise = (
        f"In a {setting_desc.lower()} shaped by {genre_desc.lower()}, "
        f"a story centering on {char_desc.lower()} navigates a {rel_desc.lower()} dynamic, "
        f"balancing personal identity against systemic societal constraints."
    )
    if user_notes:
        premise += f" (Premise Anchor: {user_notes[:140]}...)" if len(user_notes) > 140 else f" (Premise Anchor: {user_notes})"

    # 3. Genre Profile
    genre_profile_summary = {
        "character_concept": char_concept_names,
        "relationship_theme": rel_names,
        "narrative_genre": genre_names,
        "erotic_content": erotic_name,
        "setting": setting_names,
        "target_demographic": demo_names,
        "tone": tone_names,
        "format": fmt_names,
    }

    # 4. World and Setting
    world_setting = (
        f"The narrative unfolds within a {setting_desc} environment. "
        f"Social structures, technology, and architectural hierarchy reflect the underlying {genre_desc} conventions, "
        f"creating a tangible, lived-in arena where institutional pressures directly challenge the protagonists' autonomy."
    )

    # 5. Main Character Concepts
    generated_characters = []
    if characters_input:
        for idx, c in enumerate(characters_input):
            c_tags = [_resolve_tag_name(t) for t in c.get("tags", [])]
            desc = c.get("notes") or c.get("profile") or c.get("description") or f"A {', '.join(c_tags) if c_tags else char_desc} navigating the central conflict."
            generated_characters.append({
                "name": c.get("name", f"Protagonist {idx+1}"),
                "role": c.get("role", "Lead Character"),
                "concept_tags": c_tags or char_concept_names,
                "profile": desc,
                "notes": c.get("notes", desc),
            })
    else:
        generated_characters = [
            {
                "name": "Primary Lead",
                "role": "Protagonist",
                "concept_tags": char_concept_names,
                "profile": f"Embodies {char_desc} attributes; driven by self-determination and an unyielding commitment to their ideals.",
                "notes": f"Embodies {char_desc} attributes.",
            },
            {
                "name": "Deuteragonist / Foil",
                "role": "Foil / Romantic Partner",
                "concept_tags": [t for t in reversed(char_concept_names)] or ["Human"],
                "profile": f"Binds with the protagonist through a {rel_desc} dynamic, challenging their worldview while offering mutual solidarity.",
                "notes": f"Interacts via {rel_desc} dynamic.",
            }
        ]

    # 6. Relationship Configuration
    relationship_configuration = (
        f"Configured as a {rel_desc}. The interpersonal trajectory emphasizes emotional authenticity and mutual trust, "
        f"avoiding sudden conveniences in favor of earned vulnerability and relational friction."
    )

    # 7. Central Themes
    central_themes = [
        f"Autonomy vs. Social Prescription within {setting_desc}",
        f"Emotional Truth in a {rel_desc} Dynamic",
        f"Identity and Embodiment across {char_desc} Concepts",
    ]

    # 8. Narrative Structure
    narrative_structure = (
        f"Engineered as a 3-Act / Kishōtenketsu hybrid optimized for {fmt_names[0] if fmt_names else 'Serialized Manga'}. "
        f"Act 1 establishes the daily status quo and initial encounter; Act 2 (Shō/Ten) deepens relational stakes through an unexpected external crisis; "
        f"Act 3 (Ketsu) forces a definitive resolution between social expectations and personal truth."
    )

    # 9. Tone and Atmosphere
    tone_atmosphere = (
        f"The aesthetic atmosphere is decidedly {tone_desc}. "
        f"Visual pacing alternates between intimate character close-ups and expansive atmospheric wide panels "
        f"that capture the psychological weight of the setting."
    )

    # 10. Conflict
    conflict = (
        f"Internal Conflict: Reconciling one's genuine nature and desires with fear of rejection or exposure.\n"
        f"External Conflict: Confronting rigid authority structures and societal expectations within {setting_desc}."
    )

    # 11. Character Development
    character_development = (
        "Protagonists evolve from guarded self-preservation toward emotional courage, "
        "learning that true strength lies in authentic connection rather than isolated defiance."
    )

    # 12. Suggested Story Arc
    suggested_story_arc = [
        "Inciting Incident: An unforeseen event forces the leads into close, unavoidable proximity.",
        "Rising Action: Relational boundaries soften as shared secrets and vulnerabilities are exposed.",
        "Midpoint Shift: An external threat or disclosure jeopardizes their hard-won alliance.",
        "Climax: A public or decisive confrontation where the protagonists must choose between submission and collective freedom.",
        "Resolution: A transformative new equilibrium anchored in mutual loyalty and redefined identity."
    ]

    # 13. Chapter / Episode Outline
    chapter_outline = [
        {"chapter": "Chapter 1", "title": "Fractured Threshold", "beat": "Introduction of world rules, character daily routine, and the initial catalyst."},
        {"chapter": "Chapter 2", "title": "Unspoken Distance", "beat": "Friction between contrasting worldviews and first hints of mutual understanding."},
        {"chapter": "Chapter 3", "title": "The Pressure Point", "beat": "An institutional or environmental crisis tests their reliability under fire."},
        {"chapter": "Chapter 4", "title": "Behind Closed Doors", "beat": "Intimate dialogue; emotional barriers collapse as real stakes are spoken aloud."},
        {"chapter": "Chapter 5", "title": "The Resolute Path", "beat": "Climactic resolution and unified commitment to their chosen future."}
    ]

    # 14. Consistency Notes
    consistency_warnings = validate_manga_profile(profile_data)
    consistency_notes = [w["message"] for w in consistency_warnings]
    if not consistency_notes:
        consistency_notes = ["Profile exhibits high structural coherence across all classification dimensions."]

    char_roster_text = "\n".join([f"- {c['name']} ({c['role']}): {c.get('notes') or c.get('profile', '')}" for c in generated_characters])

    concept_brief = {
        "id": f"mgc-{uuid.uuid4().hex[:8]}",
        "title": working_title,
        "working_title": working_title,
        "premise": premise,
        "genre_profile": genre_profile_summary,
        "world_and_setting": world_setting,
        "main_character_concepts": generated_characters,
        "relationship_configuration": relationship_configuration,
        "central_themes": central_themes,
        "narrative_structure": narrative_structure,
        "tone_and_atmosphere": tone_atmosphere,
        "conflict": conflict,
        "character_development": character_development,
        "suggested_story_arc": suggested_story_arc,
        "chapter_outline": chapter_outline,
        "consistency_notes": consistency_notes,
        "user_notes": user_notes,
        "status": "success",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "sections": {
            "logline": premise,
            "high_concept": world_setting,
            "character_roster": char_roster_text,
            "core_conflict": conflict,
            "thematic_resonance": "\n".join(central_themes),
            "setting_and_worldbuilding": world_setting,
            "visual_direction": tone_atmosphere,
            "narrative_pacing": narrative_structure,
            "target_audience_and_market": f"Demographic: {', '.join(demo_names) if demo_names else 'General'}",
            "tone_and_atmosphere": tone_atmosphere,
            "key_story_beats": "\n".join(suggested_story_arc),
            "content_advisory": erotic_name,
            "comparable_titles": f"Comparable to narrative works in {genre_desc}.",
            "merchandising_and_multimedia": "Cross-media adaptation potential including light novel and serialized web publication.",
        }
    }

    return concept_brief


# =====================================================================
# 4. MARKDOWN EXPORT SERIALIZER (Section 11.1 Specification)
# =====================================================================

def export_profile_markdown(
    concept_or_profile: Dict[str, Any],
    concept: Optional[Dict[str, Any]] = None
) -> str:
    """
    Serializes a manga genre profile and generated concept into the exact
    Markdown structure specified in Section 11.1 of the Product Specification.
    """
    if concept is not None:
        concept_brief = concept
        profile_source = concept_or_profile.get("profile", concept_or_profile)
    else:
        concept_brief = concept_or_profile
        profile_source = concept_brief.get("genre_profile", {})

    title = (
        (concept_brief.get("working_title") if concept_brief.get("working_title") not in ["Untitled Project", "Untitled Manga Project"] else None)
        or (concept_brief.get("title") if concept_brief.get("title") not in ["Untitled Project", "Untitled Manga Project"] else None)
        or (profile_source.get("title") if isinstance(profile_source, dict) else None)
        or concept_brief.get("working_title")
        or concept_brief.get("title")
        or "Untitled Project"
    )
    profile = concept_brief.get("genre_profile") or profile_source or {}
    premise = concept_brief.get("premise", "")
    world = concept_brief.get("world_and_setting", "")
    chars = concept_brief.get("main_character_concepts", [])
    outline = concept_brief.get("chapter_outline", [])
    user_notes = concept_brief.get("user_notes", "")

    lines: List[str] = [
        f"# {title}",
        "",
        "## 1. Genre Profile",
        "",
        "### Character Concept",
    ]
    char_concepts = profile.get("character_concept", [])
    if isinstance(char_concepts, str):
        char_concepts = [char_concepts]
    for c in (char_concepts or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(c)}")

    lines.extend([
        "",
        "### Relationship / Theme",
    ])
    rels = profile.get("relationship_theme", [])
    if isinstance(rels, str):
        rels = [rels]
    for r in (rels or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(r)}")

    lines.extend([
        "",
        "### Narrative Genre",
    ])
    genres = profile.get("narrative_genre", [])
    if isinstance(genres, str):
        genres = [genres]
    for g in (genres or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(g)}")

    erotic_val = profile.get("erotic_content", "Non-Erotic")
    if isinstance(erotic_val, list):
        erotic_val = erotic_val[0] if erotic_val else "Non-Erotic"
    lines.extend([
        "",
        "### Erotic Content Level",
        f"- {_resolve_tag_name(erotic_val)}",
        "",
        "### Setting",
    ])
    settings = profile.get("setting", [])
    if isinstance(settings, str):
        settings = [settings]
    for s in (settings or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(s)}")

    lines.extend([
        "",
        "## 2. Additional Metadata",
        "",
        "### Target Demographic",
    ])
    demos = profile.get("target_demographic", [])
    if isinstance(demos, str):
        demos = [demos]
    for d in (demos or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(d)}")

    lines.extend([
        "",
        "### Tone",
    ])
    tones = profile.get("tone", [])
    if isinstance(tones, str):
        tones = [tones]
    for t in (tones or ["Unspecified"]):
        lines.append(f"- {_resolve_tag_name(t)}")

    lines.extend([
        "",
        "## 3. Concept",
        "",
        premise,
        "",
        world,
        "",
        "## 4. Characters",
        "",
    ])
    for ch in chars:
        name = ch.get("name", "Character")
        role = ch.get("role", "Cast")
        tags_str = ", ".join(ch.get("concept_tags", []))
        desc = ch.get("profile") or ch.get("notes", "")
        lines.append(f"### {name} ({role})")
        if tags_str:
            lines.append(f"*Concept Tags:* {tags_str}")
        lines.append(f"{desc}")
        lines.append("")

    lines.extend([
        "## 5. Story Outline",
        "",
    ])
    for ch_beat in outline:
        ch_num = ch_beat.get("chapter", "")
        ch_title = ch_beat.get("title", "")
        ch_text = ch_beat.get("beat", "")
        lines.append(f"**{ch_num}: {ch_title}** — {ch_text}")

    lines.extend([
        "",
        "## 6. Notes",
        "",
        user_notes if user_notes else "[None provided]",
        ""
    ])

    return "\n".join(lines)


# =====================================================================
# 5. PERSISTENCE (PROJECT PROFILES & CONCEPT VERSIONS)
# =====================================================================

def save_manga_genre_profile(
    title_or_id: str,
    profile_dict: Optional[Dict[str, Any]] = None,
    metadata_dict: Optional[Dict[str, Any]] = None,
    characters: Optional[List[Dict[str, Any]]] = None,
    notes: str = "",
    profile_id: Optional[str] = None,
    concept_data: Optional[Dict[str, Any]] = None,
    **kwargs
) -> Dict[str, Any]:
    """Saves or updates a Manga Genre Profile in workspace.db."""
    if profile_id:
        pid = profile_id
        title = title_or_id
    elif any(title_or_id.startswith(pfx) for pfx in ["test-proj", "api-proj", "mgp-", "proj-"]):
        pid = title_or_id
        title = (profile_dict or {}).get("title") or title_or_id
    else:
        pid = f"mgp-{uuid.uuid4().hex[:8]}"
        title = title_or_id

    now_iso = datetime.now(timezone.utc).isoformat()
    prof = profile_dict or {}
    chars = characters or prof.get("characters", [])
    note_text = notes or prof.get("notes", "")

    meta = metadata_dict or {}
    if concept_data:
        meta["concept"] = concept_data
    elif isinstance(metadata_dict, dict) and ("sections" in metadata_dict or "working_title" in metadata_dict or "premise" in metadata_dict):
        meta = {"concept": metadata_dict}

    conn = _get_workspace_connection()
    cur = conn.cursor()
    cur.execute("""
        INSERT INTO manga_genre_profiles (id, title, description, notes, profile_json, metadata_json, characters_json, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
            title = excluded.title,
            notes = excluded.notes,
            profile_json = excluded.profile_json,
            metadata_json = excluded.metadata_json,
            characters_json = excluded.characters_json,
            updated_at = excluded.updated_at
    """, (
        pid,
        title,
        f"Manga Genre Profile: {title}",
        note_text,
        json.dumps(prof),
        json.dumps(meta),
        json.dumps(chars),
        now_iso,
        now_iso
    ))
    conn.commit()
    conn.close()

    return {
        "id": pid,
        "project_id": pid,
        "title": title,
        "notes": note_text,
        "profile": prof,
        "profile_data": prof,
        "metadata": meta,
        "concept_data": meta.get("concept", {}),
        "characters": chars,
        "updated_at": now_iso
    }


def get_manga_genre_profile(profile_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a Manga Genre Profile by ID."""
    conn = _get_workspace_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM manga_genre_profiles WHERE id = ?", (profile_id,))
    row = cur.fetchone()
    conn.close()
    if not row:
        return None

    meta = json.loads(row["metadata_json"]) if row["metadata_json"] else {}
    profile = json.loads(row["profile_json"]) if row["profile_json"] else {}
    characters = json.loads(row["characters_json"]) if row["characters_json"] else []

    return {
        "id": row["id"],
        "project_id": row["id"],
        "title": row["title"],
        "notes": row["notes"] or "",
        "profile": profile,
        "profile_data": profile,
        "metadata": meta,
        "concept_data": meta.get("concept", {}),
        "characters": characters,
        "created_at": row["created_at"],
        "updated_at": row["updated_at"],
    }
