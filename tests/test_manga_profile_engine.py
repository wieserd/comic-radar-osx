"""
Unit and Integration Tests for Manga Genre Profile Generator Engine & API
tests/test_manga_profile_engine.py

Verifies:
1. Complete taxonomy data dictionary (10 dimensions, grouped tags, definitions, synonyms).
2. Fast taxonomy search (canonical name and synonyms like 'futa', 'anthro', 'gender bender').
3. Custom tag creation, slugification, and persistence.
4. Strict orthogonal separation rules across all 5 primary and 5 metadata dimensions.
5. Soft consistency validation (creative tension advisories, never hard blocking errors).
6. 14-section structured concept brief generation.
7. Section 11.1 Markdown export format compliance.
8. REST API endpoints via FastAPI TestClient.
"""

import pytest
import uuid
from fastapi.testclient import TestClient

from server import app
from seeds.manga_genre_taxonomy_seeds import (
    TAXONOMY_DIMENSIONS,
    BUILTIN_TAXONOMY_TAGS,
)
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


@pytest.fixture(scope="module")
def client():
    return TestClient(app)


# ---------------- 1. TAXONOMY DATA DICTIONARY ----------------

def test_taxonomy_dimensions_completeness():
    dimensions = list_taxonomy_dimensions()
    assert len(dimensions) == 10
    dim_ids = [d["id"] for d in dimensions]

    # 5 Primary Dimensions
    assert "character_concept" in dim_ids
    assert "relationship_theme" in dim_ids
    assert "narrative_genre" in dim_ids
    assert "erotic_content" in dim_ids
    assert "setting" in dim_ids

    # 5 Additional Metadata Dimensions
    assert "target_demographic" in dim_ids
    assert "content_rating" in dim_ids
    assert "format" in dim_ids
    assert "tone" in dim_ids
    assert "visual_style" in dim_ids


def test_taxonomy_tags_structure_and_grouping():
    tags = list_taxonomy_tags()
    assert len(tags) >= 60

    for tag in tags:
        assert "id" in tag
        assert "slug" in tag
        assert "name" in tag
        assert "dimension_id" in tag
        assert "group_id" in tag
        assert "definition" in tag
        assert isinstance(tag.get("synonyms", []), list)
        assert len(tag["definition"]) > 10


# ---------------- 2. FAST TAXONOMY SEARCH ----------------

def test_search_taxonomy_canonical_and_synonyms():
    # Canonical matches
    results = search_taxonomy("Furry")
    assert any(r["name"] == "Furry" for r in results)

    results = search_taxonomy("Cyberpunk")
    assert any(r["name"] == "Cyberpunk" for r in results)

    # Synonym matches
    anthro_results = search_taxonomy("anthro")
    assert any(r["name"] == "Furry" for r in anthro_results)

    futa_results = search_taxonomy("futa")
    assert any(r["name"] == "Futanari" for r in futa_results)

    gb_results = search_taxonomy("gender bender")
    assert any(r["name"] == "Gender Bender" for r in gb_results)

    # Dimension filter
    char_results = search_taxonomy("Demon", dimension_id="character_concept")
    assert all(r["dimension_id"] == "character_concept" for r in char_results)


# ---------------- 3. CUSTOM TAG CREATION & PERSISTENCE ----------------

def test_custom_tag_lifecycle():
    unique_slug = f"custom-biopunk-{uuid.uuid4().hex[:6]}"
    custom_tag = create_custom_tag(
        name="Biopunk Fleshcraft",
        dimension_id="narrative_genre",
        group_id="sci-fi-speculative",
        definition="Speculative fiction focusing on synthetic biology, mutations, and flesh augmentation.",
        synonyms=["fleshware", "bio-augmentation"],
        slug=unique_slug
    )

    assert custom_tag["slug"] == unique_slug
    assert custom_tag["is_custom"] is True

    # Check that search finds it
    search_hits = search_taxonomy("fleshware")
    assert any(t["slug"] == unique_slug for t in search_hits)

    # Slug collision check
    with pytest.raises(ValueError, match="already exists"):
        create_custom_tag(
            name="Biopunk Duplicate",
            dimension_id="narrative_genre",
            group_id="sci-fi-speculative",
            slug=unique_slug
        )


# ---------------- 4. ORTHOGONAL CLASSIFICATION RULES ----------------

def test_orthogonal_separation_invariance():
    """
    Validates that:
    - character_concept (Futanari, Furry) does NOT imply relationship or erotic level.
    - relationship_theme (Yuri, Yaoi) does NOT dictate erotic content level.
    - target_demographic does NOT constrain narrative genre.
    """
    futa_tags = [t for t in BUILTIN_TAXONOMY_TAGS if t["slug"] == "futanari"]
    assert len(futa_tags) == 1
    futa = futa_tags[0]
    assert futa["dimension_id"] == "character_concept"
    # Never classified under erotic or relationship
    assert futa["dimension_id"] != "erotic_content"
    assert futa["dimension_id"] != "relationship_theme"

    yuri_tags = [t for t in BUILTIN_TAXONOMY_TAGS if t["slug"] == "yuri_gl"]
    assert len(yuri_tags) == 1
    yuri = yuri_tags[0]
    assert yuri["dimension_id"] == "relationship_theme"
    assert yuri["dimension_id"] != "erotic_content"

    shonen_tags = [t for t in BUILTIN_TAXONOMY_TAGS if t["slug"] == "shonen"]
    assert len(shonen_tags) == 1
    assert shonen_tags[0]["dimension_id"] == "target_demographic"


# ---------------- 5. SOFT CONSISTENCY VALIDATION ----------------

def test_soft_consistency_validation_creative_tensions():
    # 1. Creative tension: Non-Erotic (All-Ages) + Hentai (18+)
    conflicted_profile = {
        "character_concept": ["futanari", "kemonomimi-beast-ears"],
        "relationship_theme": ["enemies-to-lovers"],
        "narrative_genre": ["sci-fi-cyberpunk"],
        "erotic_content": ["non-erotic-all-ages", "hentai-18-plus"],
        "setting": ["neo-tokyo-futuristic-megacity"],
        "target_demographic": ["seinen"],
        "content_rating": ["adult-18-plus"]
    }

    result = validate_manga_profile(conflicted_profile)
    assert result["valid"] is True  # NEVER blocked
    assert len(result["warnings"]) > 0
    assert any("Erotic Level Conflict" in w["title"] for w in result["warnings"])

    # 2. Demographic advisory: Kodomo (Children) + 18+ content
    kodomo_profile = {
        "character_concept": ["animal-anthro-furry"],
        "relationship_theme": ["wholesome-pure-romance"],
        "narrative_genre": ["slice-of-life"],
        "erotic_content": ["hentai-18-plus"],
        "setting": ["modern-day-japan-contemporary"],
        "target_demographic": ["kodomo-children"],
        "content_rating": ["adult-18-plus"]
    }
    k_result = validate_manga_profile(kodomo_profile)
    assert k_result["valid"] is True
    assert any("Demographic Advisory" in w["title"] for w in k_result["warnings"])

    # 3. Harmonious profile produces no critical warnings
    harmonious_profile = {
        "character_concept": ["cyborg-android"],
        "relationship_theme": ["slow-burn-romance"],
        "narrative_genre": ["sci-fi-cyberpunk"],
        "erotic_content": ["light-ecchi-fanservice"],
        "setting": ["neo-tokyo-futuristic-megacity"],
        "target_demographic": ["seinen"],
        "content_rating": ["mature-17-plus"]
    }
    h_result = validate_manga_profile(harmonious_profile)
    assert h_result["valid"] is True
    assert len(h_result["warnings"]) == 0


# ---------------- 6. 14-SECTION CONCEPT BRIEF GENERATION ----------------

def test_14_section_concept_brief_generation():
    profile = {
        "title": "Neon Blossom Hybrid",
        "character_concept": ["futanari", "cyborg-android"],
        "relationship_theme": ["enemies-to-lovers", "power-dynamic-dominant-submissive"],
        "narrative_genre": ["sci-fi-cyberpunk", "action-shonen-style"],
        "erotic_content": ["mature-erotica-borderline"],
        "setting": ["neo-tokyo-futuristic-megacity"],
        "target_demographic": ["seinen"],
        "content_rating": ["mature-17-plus"],
        "tone": ["dark-noir", "gritty-hyperkinetic"],
        "visual_style": ["high-contrast-heavy-blacks"]
    }

    characters = [
        {
            "id": "char-1",
            "name": "Kira Vance",
            "role": "Protagonist",
            "tags": ["futanari", "cyborg-android"],
            "notes": "Underground courier with experimental hydraulic chassis."
        },
        {
            "id": "char-2",
            "name": "Agent Ren",
            "role": "Antagonist / Deuteragonist",
            "tags": ["supernatural-being"],
            "notes": "Corporate security enforcer tracking rogue augmentations."
        }
    ]

    concept = generate_manga_concept(profile, characters)

    assert "id" in concept
    assert concept["title"] == "Neon Blossom Hybrid"
    sections = concept["sections"]

    # Must contain all 14 required sections
    expected_sections = [
        "logline",
        "high_concept",
        "character_roster",
        "core_conflict",
        "thematic_resonance",
        "setting_and_worldbuilding",
        "visual_direction",
        "narrative_pacing",
        "target_audience_and_market",
        "tone_and_atmosphere",
        "key_story_beats",
        "content_advisory",
        "comparable_titles",
        "merchandising_and_multimedia",
    ]

    for key in expected_sections:
        assert key in sections, f"Missing section: {key}"
        assert len(str(sections[key])) > 0

    # Ensure character roster integrated character-specific tags
    assert "Kira Vance" in sections["character_roster"]
    assert "Agent Ren" in sections["character_roster"]


# ---------------- 7. SECTION 11.1 MARKDOWN EXPORT ----------------

def test_section_11_1_markdown_export():
    profile = {
        "title": "Astraea: Bound by Silver",
        "character_concept": ["futanari", "kemonomimi-beast-ears"],
        "relationship_theme": ["enemies-to-lovers"],
        "narrative_genre": ["fantasy-dark-grimdark"],
        "erotic_content": ["mature-erotica-borderline"],
        "setting": ["dungeon-labyrinth-underground"],
        "target_demographic": ["seinen"],
        "content_rating": ["mature-17-plus"],
        "format": ["tankobon-standard"],
        "tone": ["dark-noir"],
        "visual_style": ["fine-line-screentone-rich"]
    }

    characters = [
        {"name": "Iris", "role": "Vanguard", "tags": ["futanari"], "notes": "Cursed paladin."}
    ]

    concept = generate_manga_concept(profile, characters)
    md = export_profile_markdown(profile, concept)

    assert md.startswith("# Astraea: Bound by Silver")
    assert "## 1. Genre Profile" in md
    assert "### Character Concept" in md
    assert "### Relationship / Theme" in md
    assert "### Narrative Genre" in md
    assert "### Erotic Content Level" in md
    assert "### Setting" in md
    assert "## 2. Additional Metadata" in md
    assert "Target Demographic" in md
    assert "Seinen" in md
    assert "## 3. Concept" in md
    assert "## 4. Characters" in md
    assert "## 5. Story Outline" in md
    assert "## 6. Notes" in md


# ---------------- 8. PROJECT PERSISTENCE ----------------

def test_profile_persistence():
    proj_id = f"test-proj-{uuid.uuid4().hex[:8]}"
    profile_data = {
        "title": "Persisted Chronicles",
        "character_concept": ["cyborg-android"],
        "relationship_theme": ["friends-to-lovers"],
        "narrative_genre": ["sci-fi-space-opera"],
        "erotic_content": ["non-erotic-all-ages"],
        "setting": ["space-station-orbital-colony"]
    }
    concept_data = generate_manga_concept(profile_data)

    save_manga_genre_profile(proj_id, profile_data, concept_data)

    retrieved = get_manga_genre_profile(proj_id)
    assert retrieved is not None
    assert retrieved["project_id"] == proj_id
    assert retrieved["profile_data"]["title"] == "Persisted Chronicles"
    assert "sections" in retrieved["concept_data"]


# ---------------- 9. REST API INTEGRATION TESTS ----------------

def test_api_manga_profile_endpoints(client):
    # GET /api/manga-profile/taxonomy
    res = client.get("/api/manga-profile/taxonomy")
    assert res.status_code == 200
    data = res.json()
    assert "dimensions" in data
    assert "tags" in data

    # GET /api/manga-profile/taxonomy/search
    res = client.get("/api/manga-profile/taxonomy/search?query=futa")
    assert res.status_code == 200
    hits = res.json()
    assert len(hits) > 0
    assert any(h["name"] == "Futanari" for h in hits)

    # POST /api/manga-profile/tags
    custom_slug = f"api-custom-{uuid.uuid4().hex[:6]}"
    res = client.post("/api/manga-profile/tags", json={
        "name": "API Augmented Cyborg",
        "dimension_id": "character_concept",
        "group_id": "artificial-constructed",
        "definition": "Synthetic humanoids tested via REST API.",
        "synonyms": ["api-cyborg"],
        "slug": custom_slug
    })
    assert res.status_code == 200
    assert res.json()["slug"] == custom_slug

    # POST /api/manga-profile/validate
    res = client.post("/api/manga-profile/validate", json={
        "profile": {
            "erotic_content": ["non-erotic-all-ages", "hentai-18-plus"]
        }
    })
    assert res.status_code == 200
    val_data = res.json()
    assert val_data["valid"] is True
    assert len(val_data["warnings"]) > 0

    # POST /api/manga-profile/generate
    profile_req = {
        "title": "API Cyber Shōjo",
        "character_concept": ["futanari", "cyborg-android"],
        "relationship_theme": ["enemies-to-lovers"],
        "narrative_genre": ["sci-fi-cyberpunk"],
        "erotic_content": ["mature-erotica-borderline"],
        "setting": ["neo-tokyo-futuristic-megacity"],
        "target_demographic": ["seinen"],
        "content_rating": ["mature-17-plus"]
    }
    res = client.post("/api/manga-profile/generate", json={"profile": profile_req})
    assert res.status_code == 200
    gen_data = res.json()
    assert "sections" in gen_data
    assert len(gen_data["sections"]) == 14

    # POST /api/manga-profile/export
    res = client.post("/api/manga-profile/export", json={
        "profile": profile_req,
        "concept": gen_data
    })
    assert res.status_code == 200
    export_data = res.json()
    assert "markdown" in export_data
    assert "# API Cyber Shōjo" in export_data["markdown"]

    # POST /api/manga-profile/projects & GET /api/manga-profile/projects/{id}
    api_proj_id = f"api-proj-{uuid.uuid4().hex[:8]}"
    res = client.post("/api/manga-profile/projects", json={
        "project_id": api_proj_id,
        "profile": profile_req,
        "concept": gen_data
    })
    assert res.status_code == 200

    res = client.get(f"/api/manga-profile/projects/{api_proj_id}")
    assert res.status_code == 200
    proj_res = res.json()
    assert proj_res["project_id"] == api_proj_id
