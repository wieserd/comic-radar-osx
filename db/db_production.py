"""
Comic Radar OS - Production & Story Architecture Database Layer (db/db_production.py)
Implements Phase 4 of the COMIC OS Publishing Operating System Restructure.
Manages:
1. Story Scenes & Script breakdowns linked to canonical Cast & Locations.
2. Production Jobs created from approved chapters/scripts.
3. Page-level lifecycle tracking (Thumbnails -> Pencils -> Inks -> Tones -> Lettering -> QA -> Approved).
4. Continuity validation checks between Story records and the Series Bible.
"""
import sqlite3
import json
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from core.config import WORKSPACE_DB_PATH
from db.db_pipeline import toggle_pipeline_deliverable, update_project_pipeline


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_production_tables():
    """Initializes tables for story scenes, production jobs, and page tracking."""
    conn = get_connection()
    c = conn.cursor()

    # 1. Story Scenes & Script Breakdowns
    c.execute("""
    CREATE TABLE IF NOT EXISTS story_scenes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        scene_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        chapter_num TEXT NOT NULL,
        scene_title TEXT NOT NULL,
        cast_json TEXT DEFAULT '[]',
        location_id TEXT DEFAULT '',
        location_name TEXT DEFAULT '',
        dramatic_goal TEXT DEFAULT '',
        scene_turn TEXT DEFAULT '',
        cliffhanger TEXT DEFAULT '',
        page_target INTEGER DEFAULT 20,
        script_text TEXT DEFAULT '',
        status TEXT DEFAULT 'Draft',
        continuity_warnings_json TEXT DEFAULT '[]',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_story_scenes_id ON story_scenes(scene_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_story_scenes_slug ON story_scenes(project_slug)")

    # 2. Production Jobs (Batches created from approved chapters)
    c.execute("""
    CREATE TABLE IF NOT EXISTS production_jobs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        job_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        chapter_num TEXT NOT NULL,
        title TEXT NOT NULL,
        format TEXT DEFAULT 'Tankobon / Graphic Novel',
        total_pages INTEGER DEFAULT 20,
        status TEXT DEFAULT 'In Progress',
        assigned_artist TEXT DEFAULT 'In-House Studio',
        deadline TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_prod_jobs_id ON production_jobs(job_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_prod_jobs_slug ON production_jobs(project_slug)")

    # 3. Production Pages (Granular page-by-page status and asset links)
    c.execute("""
    CREATE TABLE IF NOT EXISTS production_pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        page_id TEXT UNIQUE NOT NULL,
        job_id TEXT NOT NULL,
        project_slug TEXT NOT NULL,
        chapter_num TEXT NOT NULL,
        page_number INTEGER NOT NULL,
        cast_json TEXT DEFAULT '[]',
        location_name TEXT DEFAULT '',
        panel_count INTEGER DEFAULT 5,
        status TEXT DEFAULT 'Thumbnails',
        screentone_assets_json TEXT DEFAULT '[]',
        editorial_notes TEXT DEFAULT '',
        approved_by TEXT DEFAULT '',
        approved_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_prod_pages_id ON production_pages(page_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_prod_pages_job ON production_pages(job_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_prod_pages_slug ON production_pages(project_slug)")

    # 4. Production Checklists (Persistent audit tasks)
    c.execute("""
    CREATE TABLE IF NOT EXISTS production_checklists (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_slug TEXT NOT NULL,
        job_id TEXT DEFAULT '',
        task_id TEXT NOT NULL,
        category TEXT DEFAULT 'Preflight',
        label TEXT NOT NULL,
        detail TEXT DEFAULT '',
        done BOOLEAN DEFAULT 0,
        completed_at TIMESTAMP,
        UNIQUE(project_slug, job_id, task_id)
    )
    """)

    # 5. Storyboard Panels (Manga Nemuri / Panel-by-Panel Breakdown)
    c.execute("""
    CREATE TABLE IF NOT EXISTS storyboard_panels (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        panel_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        chapter_num TEXT NOT NULL,
        page_number INTEGER NOT NULL,
        panel_number INTEGER NOT NULL,
        shot_type TEXT DEFAULT 'Medium Shot',
        characters_json TEXT DEFAULT '[]',
        character_emotion TEXT DEFAULT '',
        dialogue TEXT DEFAULT '',
        visual_description TEXT DEFAULT '',
        location_note TEXT DEFAULT '',
        sketch_image_data TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(project_slug, chapter_num, page_number, panel_number)
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_storyboard_panel_id ON storyboard_panels(panel_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_storyboard_lookup ON storyboard_panels(project_slug, chapter_num, page_number)")

    conn.commit()
    conn.close()


# ============================================================================
# Story Scenes & Script Persistence
# ============================================================================

def save_story_scene(data: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts a story scene record linked to canonical cast and location."""
    init_production_tables()
    scene_id = data.get("scene_id") or f"scene-{int(datetime.now(timezone.utc).timestamp())}"
    slug = data.get("project_slug", "active-series")
    ch_num = data.get("chapter_num", "CH 1")
    title = data.get("scene_title") or f"{ch_num}: Main Scene"

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO story_scenes (
        scene_id, project_slug, chapter_num, scene_title,
        cast_json, location_id, location_name, dramatic_goal,
        scene_turn, cliffhanger, page_target, script_text,
        status, continuity_warnings_json, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(scene_id) DO UPDATE SET
        project_slug=excluded.project_slug,
        chapter_num=excluded.chapter_num,
        scene_title=excluded.scene_title,
        cast_json=excluded.cast_json,
        location_id=excluded.location_id,
        location_name=excluded.location_name,
        dramatic_goal=excluded.dramatic_goal,
        scene_turn=excluded.scene_turn,
        cliffhanger=excluded.cliffhanger,
        page_target=excluded.page_target,
        script_text=excluded.script_text,
        status=excluded.status,
        continuity_warnings_json=excluded.continuity_warnings_json,
        updated_at=CURRENT_TIMESTAMP
    """, (
        scene_id, slug, ch_num, title,
        json.dumps(data.get("cast") or []),
        data.get("location_id", ""),
        data.get("location_name", ""),
        data.get("dramatic_goal", ""),
        data.get("scene_turn", ""),
        data.get("cliffhanger", ""),
        int(data.get("page_target", 20)),
        data.get("script_text", ""),
        data.get("status", "Draft"),
        json.dumps(data.get("continuity_warnings") or [])
    ))
    conn.commit()
    conn.close()

    return get_story_scene(scene_id) or {}


def get_story_scene(scene_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single story scene by ID."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM story_scenes WHERE scene_id = ?", (scene_id,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "scene_id": r["scene_id"],
        "project_slug": r["project_slug"],
        "chapter_num": r["chapter_num"],
        "scene_title": r["scene_title"],
        "cast": json.loads(r["cast_json"] or "[]"),
        "location_id": r["location_id"],
        "location_name": r["location_name"],
        "dramatic_goal": r["dramatic_goal"],
        "scene_turn": r["scene_turn"],
        "cliffhanger": r["cliffhanger"],
        "page_target": r["page_target"],
        "script_text": r["script_text"],
        "status": r["status"],
        "continuity_warnings": json.loads(r["continuity_warnings_json"] or "[]"),
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    }


def list_story_scenes(slug: str, chapter_num: Optional[str] = None) -> List[Dict[str, Any]]:
    """Lists story scenes for a project with optional chapter filter."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    query = "SELECT * FROM story_scenes WHERE project_slug = ?"
    params = [slug]
    if chapter_num:
        query += " AND chapter_num = ?"
        params.append(chapter_num)
    query += " ORDER BY id ASC"
    c.execute(query, params)
    rows = c.fetchall()
    conn.close()
    return [{
        "id": r["id"],
        "scene_id": r["scene_id"],
        "project_slug": r["project_slug"],
        "chapter_num": r["chapter_num"],
        "scene_title": r["scene_title"],
        "cast": json.loads(r["cast_json"] or "[]"),
        "location_id": r["location_id"],
        "location_name": r["location_name"],
        "dramatic_goal": r["dramatic_goal"],
        "scene_turn": r["scene_turn"],
        "cliffhanger": r["cliffhanger"],
        "page_target": r["page_target"],
        "script_text": r["script_text"],
        "status": r["status"],
        "continuity_warnings": json.loads(r["continuity_warnings_json"] or "[]")
    } for r in rows]


# ============================================================================
# Production Jobs & Page Tracking
# ============================================================================

def create_production_job_from_chapter(
    slug: str,
    chapter_num: str,
    chapter_title: str,
    page_count: int = 20,
    cast: Optional[List[str]] = None,
    location_name: str = ""
) -> Dict[str, Any]:
    """
    Core Phase 4 Success Condition:
    Creates an Art & Production Job from a Chapter Outline/Script and breaks it
    down into individual production pages linked to canonical Cast & Locations.
    """
    init_production_tables()
    job_id = f"job-{slug[:16]}-{chapter_num.lower().replace(' ', '')}-{int(datetime.now(timezone.utc).timestamp())}"
    cast_list = cast or []

    conn = get_connection()
    c = conn.cursor()

    # 1. Insert Production Job
    c.execute("""
    INSERT INTO production_jobs (
        job_id, project_slug, chapter_num, title,
        format, total_pages, status, assigned_artist, notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'In Progress', 'In-House Studio', ?, CURRENT_TIMESTAMP)
    """, (
        job_id, slug, chapter_num, f"{chapter_num}: {chapter_title}",
        "Tankobon / Graphic Novel", page_count,
        f"Location: {location_name or 'Unspecified'} | Cast: {', '.join(cast_list) or 'Primary Ensemble'}"
    ))

    # 2. Automatically generate the page breakdown records
    for p_num in range(1, page_count + 1):
        p_id = f"{job_id}-p{p_num:02d}"
        c.execute("""
        INSERT INTO production_pages (
            page_id, job_id, project_slug, chapter_num,
            page_number, cast_json, location_name, panel_count,
            status, screentone_assets_json, editorial_notes, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 5, 'Thumbnails', '[]', '', CURRENT_TIMESTAMP)
        """, (
            p_id, job_id, slug, chapter_num,
            p_num, json.dumps(cast_list), location_name
        ))

    # 3. Seed Default Pre-flight Checklist for this Job
    default_checks = [
        ("res_cmyk", "Resolution & Color Profile", "Strict 300+ DPI CMYK / Greyscale halftones", "Preflight"),
        ("bleed_margins", "Bleed & Outer Margins", "0.125in outer bleed, 0.25in dialogue safety", "Preflight"),
        ("gutter_safety", "Gutter & Spine Pinch Clearance", "0.375in inner margin clearance for spine", "Preflight"),
        ("barcode_quiet", "Barcode Safe Zone", "100% white quiet zone on back cover", "Preflight"),
        ("font_outlines", "Font & Vector Outlining", "All vector sound-effects and lettering converted to curves", "QA")
    ]
    for task_id, lbl, det, cat in default_checks:
        c.execute("""
        INSERT OR IGNORE INTO production_checklists (
            project_slug, job_id, task_id, category, label, detail, done
        ) VALUES (?, ?, ?, ?, ?, ?, 0)
        """, (slug, job_id, task_id, cat, lbl, det))

    conn.commit()
    conn.close()

    # 4. Mark Stage 06 chapter_outlines as complete and advance pipeline stage
    toggle_pipeline_deliverable(slug, 6, "chapter_outlines", True)
    toggle_pipeline_deliverable(slug, 7, "page_thumbnails", True)

    update_project_pipeline(
        slug=slug,
        stage=7,
        status="In Progress",
        action_note=f"Created Production Job '{job_id}' for {chapter_num} ({page_count} pages)"
    )

    return get_production_job(job_id) or {}


def get_production_job(job_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves production job details including pages and checklist summary."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM production_jobs WHERE job_id = ?", (job_id,))
    j = c.fetchone()
    if not j:
        conn.close()
        return None

    # Fetch pages
    c.execute("SELECT * FROM production_pages WHERE job_id = ? ORDER BY page_number ASC", (job_id,))
    pages = c.fetchall()

    # Fetch checklist items
    c.execute("SELECT * FROM production_checklists WHERE job_id = ?", (job_id,))
    checks = c.fetchall()
    conn.close()

    page_list = [{
        "page_id": p["page_id"],
        "page_number": p["page_number"],
        "status": p["status"],
        "panel_count": p["panel_count"],
        "cast": json.loads(p["cast_json"] or "[]"),
        "location_name": p["location_name"],
        "screentones": json.loads(p["screentone_assets_json"] or "[]"),
        "editorial_notes": p["editorial_notes"],
        "approved_by": p["approved_by"],
        "approved_at": p["approved_at"]
    } for p in pages]

    approved_count = sum(1 for p in page_list if p["status"] == "Approved")
    total_pages = len(page_list) or j["total_pages"]

    return {
        "id": j["id"],
        "job_id": j["job_id"],
        "project_slug": j["project_slug"],
        "chapter_num": j["chapter_num"],
        "title": j["title"],
        "format": j["format"],
        "total_pages": total_pages,
        "status": j["status"],
        "assigned_artist": j["assigned_artist"],
        "notes": j["notes"],
        "approved_pages": approved_count,
        "progress_pct": round((approved_count / max(1, total_pages)) * 100),
        "pages": page_list,
        "checklist": [{
            "task_id": ch["task_id"],
            "label": ch["label"],
            "detail": ch["detail"],
            "category": ch["category"],
            "done": bool(ch["done"]),
            "completed_at": ch["completed_at"]
        } for ch in checks],
        "created_at": j["created_at"],
        "updated_at": j["updated_at"]
    }


def list_production_jobs(slug: str) -> List[Dict[str, Any]]:
    """Lists all active and completed production jobs for a project."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT job_id FROM production_jobs WHERE project_slug = ? ORDER BY id DESC", (slug,))
    rows = c.fetchall()
    conn.close()

    results = []
    for r in rows:
        job = get_production_job(r["job_id"])
        if job:
            results.append(job)
    return results


def update_page_status(
    page_id: str,
    status: str,
    editorial_notes: Optional[str] = None,
    approved_by: Optional[str] = None,
    screentones: Optional[List[str]] = None
) -> Optional[Dict[str, Any]]:
    """Updates the production lifecycle status of an individual comic page."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()

    approved_at = datetime.now(timezone.utc).isoformat() if status == "Approved" else None

    c.execute("""
    UPDATE production_pages SET
        status = ?,
        editorial_notes = COALESCE(?, editorial_notes),
        approved_by = CASE WHEN ? = 'Approved' THEN COALESCE(?, 'Editorial Lead') ELSE '' END,
        approved_at = CASE WHEN ? = 'Approved' THEN ? ELSE NULL END,
        screentone_assets_json = CASE WHEN ? IS NOT NULL THEN ? ELSE screentone_assets_json END,
        updated_at = CURRENT_TIMESTAMP
    WHERE page_id = ?
    """, (
        status, editorial_notes,
        status, approved_by,
        status, approved_at,
        json.dumps(screentones) if screentones is not None else None,
        json.dumps(screentones) if screentones is not None else "[]",
        page_id
    ))
    conn.commit()

    # Get job_id and slug to verify if all pages in job are approved
    c.execute("SELECT job_id, project_slug FROM production_pages WHERE page_id = ?", (page_id,))
    row = c.fetchone()
    conn.close()

    if row:
        job_id = row["job_id"]
        slug = row["project_slug"]
        job = get_production_job(job_id)
        if job and job["progress_pct"] == 100:
            toggle_pipeline_deliverable(slug, 7, "production_checklist", True)
            update_project_pipeline(
                slug=slug,
                stage=7,
                status="Approved",
                action_note=f"All {job['total_pages']} pages in job '{job_id}' approved for preflight"
            )

    return get_production_page(page_id)


def get_production_page(page_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single production page by page_id."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM production_pages WHERE page_id = ?", (page_id,))
    p = c.fetchone()
    conn.close()
    if not p:
        return None
    return {
        "page_id": p["page_id"],
        "job_id": p["job_id"],
        "project_slug": p["project_slug"],
        "chapter_num": p["chapter_num"],
        "page_number": p["page_number"],
        "cast": json.loads(p["cast_json"] or "[]"),
        "location_name": p["location_name"],
        "panel_count": p["panel_count"],
        "status": p["status"],
        "screentones": json.loads(p["screentone_assets_json"] or "[]"),
        "editorial_notes": p["editorial_notes"],
        "approved_by": p["approved_by"],
        "approved_at": p["approved_at"],
        "created_at": p["created_at"],
        "updated_at": p["updated_at"]
    }


def toggle_production_check(project_slug: str, job_id: str, task_id: str, done: bool) -> bool:
    """Toggles completion state of a production checklist item."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    UPDATE production_checklists
    SET done = ?, completed_at = CASE WHEN ? = 1 THEN CURRENT_TIMESTAMP ELSE NULL END
    WHERE project_slug = ? AND job_id = ? AND task_id = ?
    """, (1 if done else 0, 1 if done else 0, project_slug, job_id, task_id))
    conn.commit()
    conn.close()
    return True


# ============================================================================
# Continuity Validation Engine
# ============================================================================

def validate_story_continuity(slug: str, scene_data: Dict[str, Any]) -> List[Dict[str, Any]]:
    """
    Checks chapter/scene continuity against canonical Series Bible records:
    1. Verifies that all tagged Cast members exist in the Series Bible.
    2. Verifies that the tagged Location exists in the World Atlas.
    3. Detects presence contradictions or unregistered characters.
    """
    from db.db_series_bible import get_series_bible

    bible = get_series_bible(slug)
    warnings = []
    if not bible:
        return [{"type": "error", "message": f"No Series Bible found for project '{slug}'"}]

    module_data = bible.get("module_data") or {}
    canonical_characters = [
        c.get("name", "").strip().lower()
        for c in (module_data.get("character_bible") or [])
        if isinstance(c, dict)
    ]
    canonical_locations = [
        loc.get("name", "").strip().lower()
        for loc in (module_data.get("worldbuilding") or [])
        if isinstance(loc, dict)
    ]

    # 1. Cast validation
    scene_cast = scene_data.get("cast") or []
    for member in scene_cast:
        clean_name = str(member).strip().lower()
        if clean_name and canonical_characters and clean_name not in canonical_characters:
            warnings.append({
                "type": "warning",
                "entity": member,
                "message": f"Character '{member}' is not registered in the Canonical Character Bible."
            })

    # 2. Location validation
    scene_loc = str(scene_data.get("location_name") or "").strip().lower()
    if scene_loc and canonical_locations and scene_loc not in canonical_locations:
        warnings.append({
            "type": "info",
            "entity": scene_data.get("location_name"),
            "message": f"Setting '{scene_data.get('location_name')}' does not match any territory in the World Atlas."
        })

    return warnings


# ============================================================================
# Manga Storyboard & Panel Planner (Nemuri / ネーム)
# ============================================================================

def get_storyboard_page_panels(project_slug: str, chapter_num: str, page_number: int) -> List[Dict[str, Any]]:
    """Retrieves all storyboard panels for a specific page sorted by panel_number ASC."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
        SELECT * FROM storyboard_panels
        WHERE project_slug = ? AND chapter_num = ? AND page_number = ?
        ORDER BY panel_number ASC
    """, (project_slug, chapter_num, page_number))
    rows = c.fetchall()
    conn.close()

    panels = []
    for r in rows:
        p = dict(r)
        try:
            p["characters"] = json.loads(p.get("characters_json") or "[]")
        except Exception:
            p["characters"] = []
        panels.append(p)
    return panels


def save_storyboard_panel(data: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts a single storyboard panel record."""
    init_production_tables()
    slug = data.get("project_slug", "rewrite-the-gallows")
    ch_num = data.get("chapter_num", "CH 1")
    page_num = int(data.get("page_number", 1))
    panel_num = int(data.get("panel_number", 1))
    panel_id = data.get("panel_id") or f"panel-{slug}-{ch_num}-p{page_num}-n{panel_num}".replace(" ", "_")

    chars = data.get("characters") or []
    if isinstance(chars, str):
        try:
            chars = json.loads(chars)
        except Exception:
            chars = [c.strip() for c in chars.split(",") if c.strip()]
    chars_json = json.dumps(chars)

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO storyboard_panels (
        panel_id, project_slug, chapter_num, page_number, panel_number,
        shot_type, characters_json, character_emotion, dialogue,
        visual_description, location_note, sketch_image_data, notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(panel_id) DO UPDATE SET
        project_slug=excluded.project_slug,
        chapter_num=excluded.chapter_num,
        page_number=excluded.page_number,
        panel_number=excluded.panel_number,
        shot_type=excluded.shot_type,
        characters_json=excluded.characters_json,
        character_emotion=excluded.character_emotion,
        dialogue=excluded.dialogue,
        visual_description=excluded.visual_description,
        location_note=excluded.location_note,
        sketch_image_data=CASE WHEN excluded.sketch_image_data != '' THEN excluded.sketch_image_data ELSE storyboard_panels.sketch_image_data END,
        notes=excluded.notes,
        updated_at=CURRENT_TIMESTAMP
    """, (
        panel_id, slug, ch_num, page_num, panel_num,
        data.get("shot_type", "Medium Shot"),
        chars_json,
        data.get("character_emotion", ""),
        data.get("dialogue", ""),
        data.get("visual_description", ""),
        data.get("location_note", ""),
        data.get("sketch_image_data", ""),
        data.get("notes", "")
    ))
    conn.commit()

    c.execute("SELECT * FROM storyboard_panels WHERE panel_id = ?", (panel_id,))
    row = c.fetchone()
    conn.close()

    result = dict(row) if row else {}
    try:
        result["characters"] = json.loads(result.get("characters_json") or "[]")
    except Exception:
        result["characters"] = []
    return result


def delete_storyboard_panel(panel_id: str) -> bool:
    """Deletes a storyboard panel by panel_id."""
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("DELETE FROM storyboard_panels WHERE panel_id = ?", (panel_id,))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def get_storyboard_manifest(project_slug: str, chapter_num: Optional[str] = None) -> Dict[str, Any]:
    """
    Returns high-altitude storyboard stats across the manga (up to 200 pages):
    - total pages planned
    - total panels
    - panel count per page
    - list of pages with sketches vs text-only
    """
    init_production_tables()
    conn = get_connection()
    c = conn.cursor()

    query = """
        SELECT page_number,
               COUNT(panel_id) as panel_count,
               SUM(CASE WHEN sketch_image_data IS NOT NULL AND sketch_image_data != '' THEN 1 ELSE 0 END) as sketch_count
        FROM storyboard_panels
        WHERE project_slug = ?
    """
    params: List[Any] = [project_slug]
    if chapter_num:
        query += " AND chapter_num = ?"
        params.append(chapter_num)
    query += " GROUP BY page_number ORDER BY page_number ASC"

    c.execute(query, params)
    rows = c.fetchall()
    conn.close()

    page_map: Dict[int, Dict[str, int]] = {}
    total_panels = 0
    total_sketches = 0

    for r in rows:
        p_num = r["page_number"]
        p_cnt = r["panel_count"]
        s_cnt = r["sketch_count"]
        total_panels += p_cnt
        total_sketches += s_cnt
        page_map[p_num] = {
            "page_number": p_num,
            "panel_count": p_cnt,
            "sketch_count": s_cnt
        }

    return {
        "project_slug": project_slug,
        "chapter_num": chapter_num or "ALL",
        "total_pages_with_panels": len(page_map),
        "total_panels": total_panels,
        "total_sketches": total_sketches,
        "page_map": page_map
    }

