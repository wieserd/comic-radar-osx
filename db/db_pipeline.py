"""
Comic Radar OS - Project Pipeline & Stage State Engine (db/db_pipeline.py)
Implements Phase 2 of the COMIC OS Publishing Operating System Restructure.
Manages persistent lifecycle stages, deliverables checklist, blockers,
stage transition history, and approvals across the 8-stage publishing pipeline.
"""
import sqlite3
import json
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from core.config import WORKSPACE_DB_PATH

PIPELINE_STAGES = [
    {"stage": 1, "key": "market_intel", "name": "01 Market Intelligence", "desc": "Market signals, research & competitor landscape"},
    {"stage": 2, "key": "ideation", "name": "02 Opportunity & Ideation", "desc": "Creative brief, trope references & concept candidates"},
    {"stage": 3, "key": "concept_dev", "name": "03 Concept Development", "desc": "10-axis taxonomy & 14-section concept brief"},
    {"stage": 4, "key": "validation", "name": "04 Validation & Strategy", "desc": "Economics, KDP model & commercial greenlight"},
    {"stage": 5, "key": "series_dev", "name": "05 Series Development", "desc": "Canonical series bible: cast, world, magic & art"},
    {"stage": 6, "key": "story_dev", "name": "06 Story Development", "desc": "3-Act/Kishōtenketsu beats, season arcs & scripts"},
    {"stage": 7, "key": "art_production", "name": "07 Art & Production", "desc": "Thumbnails, screentones, panels & preflight"},
    {"stage": 8, "key": "publishing", "name": "08 Publishing & Performance", "desc": "Keywords, launch distribution & sales feedback"}
]

STAGE_NAMES = {s["stage"]: s["name"] for s in PIPELINE_STAGES}

DEFAULT_DELIVERABLES_MAP = {
    "1": [
        {"id": "market_opp_report", "name": "Market Opportunity Report", "required": True, "done": True, "notes": "Identified niche demand and competitive gap."},
        {"id": "competitor_comps", "name": "Competitor Comps & Release Dates", "required": True, "done": True, "notes": "Mapped 90-day launch calendar."}
    ],
    "2": [
        {"id": "creative_brief", "name": "Creative Brief & Constraints", "required": True, "done": True, "notes": "Trope stacking & hook differentiation."},
        {"id": "concept_candidates", "name": "Selected Concept Candidates", "required": True, "done": True, "notes": "3 high-concept candidates evaluated."}
    ],
    "3": [
        {"id": "concept_dossier", "name": "14-Section Concept Brief", "required": True, "done": True, "notes": "Conforms to Section 11.1 specification."},
        {"id": "orthogonal_taxonomy", "name": "Orthogonal Taxonomy & Bindings", "required": True, "done": True, "notes": "Decoupled species from genre tropes."}
    ],
    "4": [
        {"id": "complete_strategy", "name": "5-Pillar Publishing Strategy", "required": True, "done": True, "notes": "Target reader corridor & pricing set."},
        {"id": "kdp_financial_model", "name": "KDP / Offset Unit Cost Model", "required": True, "done": True, "notes": "Print run margin assessment."},
        {"id": "greenlight_approval", "name": "Commercial Greenlight Approval", "required": True, "done": True, "notes": "Formal imprint greenlight signoff."}
    ],
    "5": [
        {"id": "character_bible", "name": "Primary Cast & Flaws", "required": True, "done": True, "notes": "Heroine, foil, rivals & motivations."},
        {"id": "world_atlas", "name": "World Atlas & Geography", "required": True, "done": True, "notes": "Territory boundaries, nobility & law."},
        {"id": "magic_or_power_rules", "name": "Supernatural / Technical Rules", "required": False, "done": True, "notes": "Hard constraints & physical costs."},
        {"id": "visual_direction", "name": "Visual Art Direction & Color Keys", "required": True, "done": True, "notes": "Paneling principles & costume bible."}
    ],
    "6": [
        {"id": "story_structure", "name": "Master 3-Act / Kishōtenketsu Beats", "required": True, "done": True, "notes": "Core dramatic turning points."},
        {"id": "season_arcs", "name": "Multi-Volume Season Roadmap", "required": True, "done": False, "notes": "Serialization arcs over 5 volumes."},
        {"id": "chapter_outlines", "name": "Granular Chapter Outlines & Pacing", "required": True, "done": False, "notes": "Scene breakdowns & cliffhangers."}
    ],
    "7": [
        {"id": "page_thumbnails", "name": "Page Breakdowns & Thumbnails", "required": True, "done": False, "notes": "Visual layout and reading flow."},
        {"id": "screentones_and_fx", "name": "Screentones & Manga Backgrounds", "required": True, "done": False, "notes": "300 DPI halftones & vector scenery."},
        {"id": "production_checklist", "name": "Preflight & Asset Proofing", "required": True, "done": False, "notes": "Print bleed & resolution verification."}
    ],
    "8": [
        {"id": "kdp_7_keywords", "name": "KDP 7-Keywords & Book Trade Dress", "required": True, "done": False, "notes": "Amazon store search optimization."},
        {"id": "launch_schedule", "name": "Distribution & Launch Schedule", "required": True, "done": False, "notes": "Pre-order timeline & promos."},
        {"id": "performance_feedback", "name": "Sales & Market Feedback Loop", "required": False, "done": False, "notes": "Actuals vs forecast validation."}
    ]
}


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_pipeline_table():
    """Initializes the project_pipelines table in workspace.db."""
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS project_pipelines (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        project_slug TEXT UNIQUE NOT NULL,
        current_stage INTEGER DEFAULT 5,
        stage_status TEXT DEFAULT 'In Progress',
        deliverables_json TEXT DEFAULT '{}',
        blockers_json TEXT DEFAULT '[]',
        next_action TEXT DEFAULT '',
        history_json TEXT DEFAULT '[]',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_project_pipelines_slug ON project_pipelines(project_slug)")
    conn.commit()
    conn.close()


def get_project_pipeline(slug: str) -> Dict[str, Any]:
    """Retrieves or auto-initializes the pipeline state for a project."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM project_pipelines WHERE project_slug = ?", (slug,))
    row = c.fetchone()

    if not row:
        # Default initialization for flagship vs greenfield
        initial_stage = 5 if slug == "rewrite-the-gallows" else 3
        initial_status = "In Progress"
        delivs = json.loads(json.dumps(DEFAULT_DELIVERABLES_MAP))
        blockers = []
        next_action = "Complete Season Arcs & Chapter Outline in Stage 06" if slug == "rewrite-the-gallows" else "Complete 14-Section Concept Brief in Stage 03"
        history = [
            {
                "stage": initial_stage,
                "status": initial_status,
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "action": "Pipeline Initialized",
                "reason": "Initial pipeline setup under COMIC OS 8-stage architecture"
            }
        ]

        c.execute("""
        INSERT INTO project_pipelines (
            project_slug, current_stage, stage_status, deliverables_json,
            blockers_json, next_action, history_json, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        """, (
            slug, initial_stage, initial_status,
            json.dumps(delivs), json.dumps(blockers), next_action, json.dumps(history)
        ))
        conn.commit()
        c.execute("SELECT * FROM project_pipelines WHERE project_slug = ?", (slug,))
        row = c.fetchone()

    conn.close()

    try:
        deliverables = json.loads(row["deliverables_json"] or "{}")
    except Exception:
        deliverables = DEFAULT_DELIVERABLES_MAP
    try:
        blockers = json.loads(row["blockers_json"] or "[]")
    except Exception:
        blockers = []
    try:
        history = json.loads(row["history_json"] or "[]")
    except Exception:
        history = []

    stage_num = row["current_stage"]
    stage_info = next((s for s in PIPELINE_STAGES if s["stage"] == stage_num), PIPELINE_STAGES[0])

    # Calculate overall pipeline completion percentage
    total_delivs = sum(len(items) for items in deliverables.values())
    done_delivs = sum(sum(1 for d in items if d.get("done")) for items in deliverables.values())
    completion_pct = round((done_delivs / max(1, total_delivs)) * 100)

    return {
        "id": row["id"],
        "project_slug": row["project_slug"],
        "current_stage": stage_num,
        "stage_name": stage_info["name"],
        "stage_desc": stage_info["desc"],
        "stage_status": row["stage_status"],
        "deliverables": deliverables,
        "blockers": blockers,
        "next_action": row["next_action"] or "Advance deliverables in current stage",
        "history": history,
        "completion_pct": completion_pct,
        "stages_catalog": PIPELINE_STAGES,
        "updated_at": row["updated_at"]
    }


def update_project_pipeline(
    slug: str,
    stage: Optional[int] = None,
    status: Optional[str] = None,
    deliverables: Optional[Dict[str, Any]] = None,
    blockers: Optional[List[Dict[str, Any]]] = None,
    next_action: Optional[str] = None,
    action_note: str = ""
) -> Dict[str, Any]:
    """Updates pipeline stage, status, deliverables, or records approval."""
    current = get_project_pipeline(slug)
    conn = get_connection()
    c = conn.cursor()

    new_stage = stage if stage is not None else current["current_stage"]
    new_status = status or current["stage_status"]
    new_delivs = deliverables if deliverables is not None else current["deliverables"]
    new_blockers = blockers if blockers is not None else current["blockers"]
    new_action = next_action if next_action is not None else current["next_action"]

    history = current["history"]
    if action_note or (stage is not None and stage != current["current_stage"]) or (status and status != current["stage_status"]):
        history.append({
            "stage": new_stage,
            "status": new_status,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "action": action_note or f"Stage updated to {STAGE_NAMES.get(new_stage, f'Stage {new_stage}')} ({new_status})",
            "reason": action_note
        })

    c.execute("""
    UPDATE project_pipelines SET
        current_stage = ?,
        stage_status = ?,
        deliverables_json = ?,
        blockers_json = ?,
        next_action = ?,
        history_json = ?,
        updated_at = CURRENT_TIMESTAMP
    WHERE project_slug = ?
    """, (
        new_stage, new_status,
        json.dumps(new_delivs), json.dumps(new_blockers), new_action,
        json.dumps(history), slug
    ))
    conn.commit()
    conn.close()

    return get_project_pipeline(slug)


def toggle_pipeline_deliverable(slug: str, stage_num: int, deliverable_id: str, done: bool) -> Dict[str, Any]:
    """Toggles completion state of a specific deliverable item."""
    pipeline = get_project_pipeline(slug)
    delivs = pipeline["deliverables"]
    stage_key = str(stage_num)

    if stage_key in delivs:
        for item in delivs[stage_key]:
            if item.get("id") == deliverable_id:
                item["done"] = done
                item["completed_at"] = datetime.now(timezone.utc).isoformat() if done else None
                break

    action_msg = f"{'Completed' if done else 'Reopened'} deliverable: {deliverable_id} in Stage 0{stage_num}"
    return update_project_pipeline(slug, deliverables=delivs, action_note=action_msg)


def get_pipeline_overview() -> Dict[str, Any]:
    """Aggregates portfolio-wide pipeline metrics for the Command Center."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT project_slug, current_stage, stage_status, blockers_json, next_action, updated_at FROM project_pipelines")
    rows = c.fetchall()
    conn.close()

    stage_counts = {s["stage"]: 0 for s in PIPELINE_STAGES}
    status_counts = {"In Progress": 0, "Approved": 0, "In Review": 0, "Blocked": 0, "On Hold": 0}
    total_blockers = 0
    projects_list = []

    for r in rows:
        st = r["current_stage"]
        if st in stage_counts:
            stage_counts[st] += 1
        stat = r["stage_status"]
        if stat in status_counts:
            status_counts[stat] += 1
        else:
            status_counts[stat] = 1

        try:
            blockers = json.loads(r["blockers_json"] or "[]")
        except Exception:
            blockers = []
        total_blockers += len(blockers)

        projects_list.append({
            "slug": r["project_slug"],
            "current_stage": st,
            "stage_name": STAGE_NAMES.get(st, f"Stage {st}"),
            "status": stat,
            "blockers_count": len(blockers),
            "next_action": r["next_action"],
            "updated_at": r["updated_at"]
        })

    return {
        "total_projects": len(rows),
        "stage_distribution": stage_counts,
        "status_distribution": status_counts,
        "total_blockers": total_blockers,
        "projects": projects_list,
        "stages_catalog": PIPELINE_STAGES
    }
