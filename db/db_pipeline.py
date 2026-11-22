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
    {"stage": 1, "key": "market_intel", "name": "Market Intelligence", "desc": "Market signals, research & competitor landscape"},
    {"stage": 2, "key": "ideation", "name": "Opportunity & Ideation", "desc": "Creative brief, trope references & concept candidates"},
    {"stage": 3, "key": "concept_dev", "name": "Concept Development", "desc": "10-axis taxonomy & 14-section concept brief"},
    {"stage": 4, "key": "validation", "name": "Validation & Strategy", "desc": "Economics, KDP model & commercial greenlight"},
    {"stage": 5, "key": "series_dev", "name": "Series Development", "desc": "Canonical series bible: cast, world, magic & art"},
    {"stage": 6, "key": "story_dev", "name": "Story Development", "desc": "3-Act/Kishōtenketsu beats, season arcs & scripts"},
    {"stage": 7, "key": "art_production", "name": "Art & Production", "desc": "Thumbnails, screentones, panels & preflight"},
    {"stage": 8, "key": "publishing", "name": "Publishing & Performance", "desc": "Keywords, launch distribution & sales feedback"}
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
    """Initializes project_pipelines and Stage 01-05 handoff tables in workspace.db."""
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

    # Stage 01: Market Opportunity Reports
    c.execute("""
    CREATE TABLE IF NOT EXISTS pipeline_opportunity_reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        report_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        title TEXT NOT NULL,
        market TEXT DEFAULT 'Amazon US / Kindle Comics',
        genre TEXT DEFAULT '',
        subgenre TEXT DEFAULT '',
        target_reader TEXT DEFAULT '',
        demand_indicators TEXT DEFAULT '',
        competitor_set TEXT DEFAULT '',
        pricing_benchmark TEXT DEFAULT '',
        saturation_assessment TEXT DEFAULT '',
        niche_gap TEXT DEFAULT '',
        confidence_score REAL DEFAULT 85.0,
        risks TEXT DEFAULT '',
        creative_opportunity TEXT DEFAULT '',
        evidence_json TEXT DEFAULT '{}',
        status TEXT DEFAULT 'New',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_opp_reports_id ON pipeline_opportunity_reports(report_id)")

    # Stage 02: Selected Concept Candidates
    c.execute("""
    CREATE TABLE IF NOT EXISTS pipeline_concept_candidates (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        candidate_id TEXT UNIQUE NOT NULL,
        opportunity_id TEXT DEFAULT '',
        project_slug TEXT NOT NULL,
        working_title TEXT NOT NULL,
        logline TEXT DEFAULT '',
        premise TEXT DEFAULT '',
        genre TEXT DEFAULT '',
        subgenres TEXT DEFAULT '',
        intended_audience TEXT DEFAULT '',
        core_hook TEXT DEFAULT '',
        main_conflict TEXT DEFAULT '',
        differentiation TEXT DEFAULT '',
        visual_direction TEXT DEFAULT '',
        evaluation_notes TEXT DEFAULT '',
        status TEXT DEFAULT 'Candidate',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_concept_cand_id ON pipeline_concept_candidates(candidate_id)")

    # Stage 04: Approved Publishing Blueprints (Commercial Greenlight)
    c.execute("""
    CREATE TABLE IF NOT EXISTS pipeline_publishing_blueprints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        blueprint_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        concept_dossier_json TEXT DEFAULT '{}',
        strategy_pillars_json TEXT DEFAULT '{}',
        financial_model_json TEXT DEFAULT '{}',
        risk_register_json TEXT DEFAULT '[]',
        decision TEXT DEFAULT 'Approved',
        decision_rationale TEXT DEFAULT '',
        approved_by TEXT DEFAULT 'Editorial Board',
        approved_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_pub_blueprints_id ON pipeline_publishing_blueprints(blueprint_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_pub_blueprints_slug ON pipeline_publishing_blueprints(project_slug)")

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


# ============================================================================
# STAGE 01: Market Opportunity Reports Persistence & Handoff
# ============================================================================

def save_opportunity_report(data: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts a Market Opportunity Report (Stage 01 Deliverable)."""
    init_pipeline_table()
    report_id = data.get("report_id") or f"opp-{int(datetime.now(timezone.utc).timestamp())}"
    slug = data.get("project_slug") or "market-intel-scan"
    title = (data.get("title") or "Commercial Market Opportunity").strip()

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO pipeline_opportunity_reports (
        report_id, project_slug, title, market, genre, subgenre,
        target_reader, demand_indicators, competitor_set, pricing_benchmark,
        saturation_assessment, niche_gap, confidence_score, risks,
        creative_opportunity, evidence_json, status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(report_id) DO UPDATE SET
        project_slug=excluded.project_slug,
        title=excluded.title,
        market=excluded.market,
        genre=excluded.genre,
        subgenre=excluded.subgenre,
        target_reader=excluded.target_reader,
        demand_indicators=excluded.demand_indicators,
        competitor_set=excluded.competitor_set,
        pricing_benchmark=excluded.pricing_benchmark,
        saturation_assessment=excluded.saturation_assessment,
        niche_gap=excluded.niche_gap,
        confidence_score=excluded.confidence_score,
        risks=excluded.risks,
        creative_opportunity=excluded.creative_opportunity,
        evidence_json=excluded.evidence_json,
        status=excluded.status,
        updated_at=CURRENT_TIMESTAMP
    """, (
        report_id, slug, title,
        data.get("market", "Amazon US / Kindle Comics"),
        data.get("genre", ""),
        data.get("subgenre", ""),
        data.get("target_reader", ""),
        data.get("demand_indicators", ""),
        data.get("competitor_set", ""),
        data.get("pricing_benchmark", "$12.99 - $14.99"),
        data.get("saturation_assessment", "Moderate"),
        data.get("niche_gap", ""),
        float(data.get("confidence_score", 85.0)),
        data.get("risks", ""),
        data.get("creative_opportunity", ""),
        json.dumps(data.get("evidence") or {}),
        data.get("status", "New")
    ))
    conn.commit()
    conn.close()

    # Automatically check off Stage 01 deliverable if slug exists in pipelines
    if slug:
        toggle_pipeline_deliverable(slug, 1, "market_opp_report", True)

    return get_opportunity_report(report_id) or {}


def get_opportunity_reports(slug: Optional[str] = None, status: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieves list of Market Opportunity Reports with optional filtering."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    query = "SELECT * FROM pipeline_opportunity_reports WHERE 1=1"
    params = []
    if slug:
        query += " AND project_slug = ?"
        params.append(slug)
    if status:
        query += " AND status = ?"
        params.append(status)
    query += " ORDER BY created_at DESC"
    c.execute(query, params)
    rows = c.fetchall()
    conn.close()

    results = []
    for r in rows:
        results.append({
            "id": r["id"],
            "report_id": r["report_id"],
            "project_slug": r["project_slug"],
            "title": r["title"],
            "market": r["market"],
            "genre": r["genre"],
            "subgenre": r["subgenre"],
            "target_reader": r["target_reader"],
            "demand_indicators": r["demand_indicators"],
            "competitor_set": r["competitor_set"],
            "pricing_benchmark": r["pricing_benchmark"],
            "saturation_assessment": r["saturation_assessment"],
            "niche_gap": r["niche_gap"],
            "confidence_score": r["confidence_score"],
            "risks": r["risks"],
            "creative_opportunity": r["creative_opportunity"],
            "evidence": json.loads(r["evidence_json"] or "{}"),
            "status": r["status"],
            "created_at": r["created_at"],
            "updated_at": r["updated_at"]
        })
    return results


def get_opportunity_report(report_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single Market Opportunity Report by ID."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM pipeline_opportunity_reports WHERE report_id = ?", (report_id,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "report_id": r["report_id"],
        "project_slug": r["project_slug"],
        "title": r["title"],
        "market": r["market"],
        "genre": r["genre"],
        "subgenre": r["subgenre"],
        "target_reader": r["target_reader"],
        "demand_indicators": r["demand_indicators"],
        "competitor_set": r["competitor_set"],
        "pricing_benchmark": r["pricing_benchmark"],
        "saturation_assessment": r["saturation_assessment"],
        "niche_gap": r["niche_gap"],
        "confidence_score": r["confidence_score"],
        "risks": r["risks"],
        "creative_opportunity": r["creative_opportunity"],
        "evidence": json.loads(r["evidence_json"] or "{}"),
        "status": r["status"],
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    }


# ============================================================================
# STAGE 02: Selected Concept Candidates Persistence & Handoff
# ============================================================================

def save_concept_candidate(data: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts an Ideation Concept Candidate (Stage 02 Deliverable)."""
    init_pipeline_table()
    cand_id = data.get("candidate_id") or f"cand-{int(datetime.now(timezone.utc).timestamp())}"
    slug = data.get("project_slug") or "ideation-draft"
    title = (data.get("working_title") or "Untitled Concept Candidate").strip()

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO pipeline_concept_candidates (
        candidate_id, opportunity_id, project_slug, working_title,
        logline, premise, genre, subgenres, intended_audience,
        core_hook, main_conflict, differentiation, visual_direction,
        evaluation_notes, status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(candidate_id) DO UPDATE SET
        opportunity_id=excluded.opportunity_id,
        project_slug=excluded.project_slug,
        working_title=excluded.working_title,
        logline=excluded.logline,
        premise=excluded.premise,
        genre=excluded.genre,
        subgenres=excluded.subgenres,
        intended_audience=excluded.intended_audience,
        core_hook=excluded.core_hook,
        main_conflict=excluded.main_conflict,
        differentiation=excluded.differentiation,
        visual_direction=excluded.visual_direction,
        evaluation_notes=excluded.evaluation_notes,
        status=excluded.status,
        updated_at=CURRENT_TIMESTAMP
    """, (
        cand_id,
        data.get("opportunity_id", ""),
        slug, title,
        data.get("logline", ""),
        data.get("premise", ""),
        data.get("genre", "Fantasy"),
        data.get("subgenres", ""),
        data.get("intended_audience", ""),
        data.get("core_hook", ""),
        data.get("main_conflict", ""),
        data.get("differentiation", ""),
        data.get("visual_direction", ""),
        data.get("evaluation_notes", ""),
        data.get("status", "Candidate")
    ))
    conn.commit()
    conn.close()

    # If selected or promoted, check off Stage 02 concept_candidates deliverable
    if data.get("status") in ["Selected", "Promoted"] and slug:
        toggle_pipeline_deliverable(slug, 2, "concept_candidates", True)

    return get_concept_candidate(cand_id) or {}


def get_concept_candidates(slug: Optional[str] = None, opp_id: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieves concept candidates with optional project or opportunity filters."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    query = "SELECT * FROM pipeline_concept_candidates WHERE 1=1"
    params = []
    if slug:
        query += " AND project_slug = ?"
        params.append(slug)
    if opp_id:
        query += " AND opportunity_id = ?"
        params.append(opp_id)
    query += " ORDER BY created_at DESC"
    c.execute(query, params)
    rows = c.fetchall()
    conn.close()

    return [{
        "id": r["id"],
        "candidate_id": r["candidate_id"],
        "opportunity_id": r["opportunity_id"],
        "project_slug": r["project_slug"],
        "working_title": r["working_title"],
        "logline": r["logline"],
        "premise": r["premise"],
        "genre": r["genre"],
        "subgenres": r["subgenres"],
        "intended_audience": r["intended_audience"],
        "core_hook": r["core_hook"],
        "main_conflict": r["main_conflict"],
        "differentiation": r["differentiation"],
        "visual_direction": r["visual_direction"],
        "evaluation_notes": r["evaluation_notes"],
        "status": r["status"],
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    } for r in rows]


def get_concept_candidate(candidate_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single concept candidate by ID."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM pipeline_concept_candidates WHERE candidate_id = ?", (candidate_id,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "candidate_id": r["candidate_id"],
        "opportunity_id": r["opportunity_id"],
        "project_slug": r["project_slug"],
        "working_title": r["working_title"],
        "logline": r["logline"],
        "premise": r["premise"],
        "genre": r["genre"],
        "subgenres": r["subgenres"],
        "intended_audience": r["intended_audience"],
        "core_hook": r["core_hook"],
        "main_conflict": r["main_conflict"],
        "differentiation": r["differentiation"],
        "visual_direction": r["visual_direction"],
        "evaluation_notes": r["evaluation_notes"],
        "status": r["status"],
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    }


def update_candidate_status(candidate_id: str, status: str, notes: str = "") -> Optional[Dict[str, Any]]:
    """Updates selection status (Candidate, Selected, Promoted, Rejected)."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    if notes:
        c.execute("""
        UPDATE pipeline_concept_candidates
        SET status = ?, evaluation_notes = ?, updated_at = CURRENT_TIMESTAMP
        WHERE candidate_id = ?
        """, (status, notes, candidate_id))
    else:
        c.execute("""
        UPDATE pipeline_concept_candidates
        SET status = ?, updated_at = CURRENT_TIMESTAMP
        WHERE candidate_id = ?
        """, (status, candidate_id))
    conn.commit()
    conn.close()
    return get_concept_candidate(candidate_id)


# ============================================================================
# STAGE 04 & 05: Approved Publishing Blueprints & Commercial Greenlight
# ============================================================================

def save_publishing_blueprint(data: Dict[str, Any]) -> Dict[str, Any]:
    """Records the Approved Publishing Blueprint & Commercial Greenlight (Stage 04 Deliverable)."""
    init_pipeline_table()
    blueprint_id = data.get("blueprint_id") or f"bp-{int(datetime.now(timezone.utc).timestamp())}"
    slug = data.get("project_slug") or "active-series"

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO pipeline_publishing_blueprints (
        blueprint_id, project_slug, concept_dossier_json, strategy_pillars_json,
        financial_model_json, risk_register_json, decision, decision_rationale,
        approved_by, approved_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(blueprint_id) DO UPDATE SET
        project_slug=excluded.project_slug,
        concept_dossier_json=excluded.concept_dossier_json,
        strategy_pillars_json=excluded.strategy_pillars_json,
        financial_model_json=excluded.financial_model_json,
        risk_register_json=excluded.risk_register_json,
        decision=excluded.decision,
        decision_rationale=excluded.decision_rationale,
        approved_by=excluded.approved_by,
        approved_at=CURRENT_TIMESTAMP
    """, (
        blueprint_id, slug,
        json.dumps(data.get("concept_dossier") or {}),
        json.dumps(data.get("strategy_pillars") or {}),
        json.dumps(data.get("financial_model") or {}),
        json.dumps(data.get("risk_register") or []),
        data.get("decision", "Approved"),
        data.get("decision_rationale", "Commercial viability verified against comp benchmarks."),
        data.get("approved_by", "Editorial Board")
    ))
    conn.commit()
    conn.close()

    # If decision is Approved, mark Stage 04 deliverables as complete
    if data.get("decision") == "Approved" and slug:
        toggle_pipeline_deliverable(slug, 4, "complete_strategy", True)
        toggle_pipeline_deliverable(slug, 4, "kdp_financial_model", True)
        toggle_pipeline_deliverable(slug, 4, "greenlight_approval", True)

    return get_publishing_blueprint(slug) or {}


def get_publishing_blueprint(slug: str) -> Optional[Dict[str, Any]]:
    """Retrieves the latest Approved Publishing Blueprint for a project."""
    init_pipeline_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    SELECT * FROM pipeline_publishing_blueprints
    WHERE project_slug = ?
    ORDER BY approved_at DESC LIMIT 1
    """, (slug,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "blueprint_id": r["blueprint_id"],
        "project_slug": r["project_slug"],
        "concept_dossier": json.loads(r["concept_dossier_json"] or "{}"),
        "strategy_pillars": json.loads(r["strategy_pillars_json"] or "{}"),
        "financial_model": json.loads(r["financial_model_json"] or "{}"),
        "risk_register": json.loads(r["risk_register_json"] or "[]"),
        "decision": r["decision"],
        "decision_rationale": r["decision_rationale"],
        "approved_by": r["approved_by"],
        "approved_at": r["approved_at"],
        "created_at": r["created_at"]
    }

