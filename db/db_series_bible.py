"""
Comic Radar OS - Series Bible & Narrative Architecture Database Layer (db/db_series_bible.py)
Manages persistence for the 11 Imprint Studio narrative development modules:
Concept Core, Character Bible, Relationships, Worldbuilding, Politics, Magic,
Story Structure, Season Arcs, Chapter Outline, Romance Trajectory, Visual Direction.
"""
import sqlite3
import json
import re
from typing import Dict, Any, List, Optional
from core.config import WORKSPACE_DB_PATH


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_series_bible_table():
    """Initializes the series_bibles table inside workspace.db."""
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS series_bibles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        logline TEXT,
        premise TEXT,
        setting TEXT,
        conflict TEXT,
        themes_json TEXT DEFAULT '[]',
        demographics_json TEXT DEFAULT '{}',
        tropes_json TEXT DEFAULT '[]',
        format_profile_json TEXT DEFAULT '{}',
        buyer_psychology_json TEXT DEFAULT '{}',
        module_data_json TEXT DEFAULT '{}',
        cover_image TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_series_bibles_slug ON series_bibles(slug)")
    # Schema Migration: Ensure cover_image column exists on existing installations
    c.execute("PRAGMA table_info(series_bibles)")
    existing_cols = [col[1] for col in c.fetchall()]
    if "cover_image" not in existing_cols:
        c.execute("ALTER TABLE series_bibles ADD COLUMN cover_image TEXT DEFAULT ''")
    conn.commit()
    conn.close()


def slugify(text: str) -> str:
    clean = re.sub(r'[^a-zA-Z0-9\s-]', '', text).strip().lower()
    return re.sub(r'[-\s]+', '-', clean)[:64]


def save_series_bible(bible: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts a complete or partial series bible entry."""
    init_series_bible_table()
    title = (bible.get("title") or "Untitled Series").strip()
    slug = bible.get("slug") or slugify(title)
    if not slug:
        slug = f"series-{sqlite3.connect(':memory:').total_changes}"

    conn = get_connection()
    c = conn.cursor()

    themes_json = json.dumps(bible.get("themes") or [], ensure_ascii=False)
    demographics_json = json.dumps(bible.get("demographics") or {}, ensure_ascii=False)
    tropes_json = json.dumps(bible.get("tropes") or [], ensure_ascii=False)
    format_json = json.dumps(bible.get("format_profile") or {}, ensure_ascii=False)
    buyer_json = json.dumps(bible.get("buyer_psychology") or {}, ensure_ascii=False)
    module_data_json = json.dumps(bible.get("module_data") or {}, ensure_ascii=False)
    cover_image = bible.get("cover_image", "")

    c.execute("""
    INSERT INTO series_bibles (
        slug, title, logline, premise, setting, conflict,
        themes_json, demographics_json, tropes_json, format_profile_json,
        buyer_psychology_json, module_data_json, cover_image, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(slug) DO UPDATE SET
        title=excluded.title,
        logline=excluded.logline,
        premise=excluded.premise,
        setting=excluded.setting,
        conflict=excluded.conflict,
        themes_json=excluded.themes_json,
        demographics_json=excluded.demographics_json,
        tropes_json=excluded.tropes_json,
        format_profile_json=excluded.format_profile_json,
        buyer_psychology_json=excluded.buyer_psychology_json,
        module_data_json=excluded.module_data_json,
        cover_image=CASE WHEN excluded.cover_image != '' THEN excluded.cover_image ELSE series_bibles.cover_image END,
        updated_at=CURRENT_TIMESTAMP
    """, (
        slug, title, bible.get("logline", ""), bible.get("premise", ""),
        bible.get("setting", ""), bible.get("conflict", ""),
        themes_json, demographics_json, tropes_json, format_json,
        buyer_json, module_data_json, cover_image
    ))
    conn.commit()
    conn.close()

    return get_series_bible(slug)


def get_series_bible(slug: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single series bible entry by slug."""
    init_series_bible_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM series_bibles WHERE slug = ?", (slug,))
    row = c.fetchone()
    conn.close()

    if not row:
        return None

    res = {
        "id": row["id"],
        "slug": row["slug"],
        "title": row["title"],
        "logline": row["logline"],
        "premise": row["premise"],
        "setting": row["setting"],
        "conflict": row["conflict"],
        "themes": json.loads(row["themes_json"] or "[]"),
        "demographics": json.loads(row["demographics_json"] or "{}"),
        "tropes": json.loads(row["tropes_json"] or "[]"),
        "format_profile": json.loads(row["format_profile_json"] or "{}"),
        "buyer_psychology": json.loads(row["buyer_psychology_json"] or "{}"),
        "module_data": json.loads(row["module_data_json"] or "{}"),
        "cover_image": row["cover_image"] if "cover_image" in row.keys() else "",
        "created_at": row["created_at"],
        "updated_at": row["updated_at"]
    }
    # Auto-populate flagship character bible & relationships if not yet set for benchmark
    if row["slug"] == "rewrite-the-gallows":
        try:
            from engines.series_bible_engine import (
                FLAGSHIP_CHARACTER_CAST,
                FLAGSHIP_RELATIONSHIPS,
                FLAGSHIP_WORLDBUILDING,
                FLAGSHIP_POLITICAL_SYSTEM
            )
            if "character_bible" not in res["module_data"]:
                res["module_data"]["character_bible"] = [dict(c) for c in FLAGSHIP_CHARACTER_CAST]
            if "relationships" not in res["module_data"]:
                res["module_data"]["relationships"] = [dict(r) for r in FLAGSHIP_RELATIONSHIPS]
            if "worldbuilding" not in res["module_data"]:
                res["module_data"]["worldbuilding"] = json.loads(json.dumps(FLAGSHIP_WORLDBUILDING))
            if "political_system" not in res["module_data"]:
                res["module_data"]["political_system"] = json.loads(json.dumps(FLAGSHIP_POLITICAL_SYSTEM))
            if "magic_system" not in res["module_data"]:
                try:
                    from engines.series_bible_magic_engine import FLAGSHIP_MAGIC_SYSTEM
                    res["module_data"]["magic_system"] = json.loads(json.dumps(FLAGSHIP_MAGIC_SYSTEM))
                except Exception:
                    pass
            try:
                from engines.series_bible_plot_engine import (
                    FLAGSHIP_STORY_STRUCTURE,
                    FLAGSHIP_SEASON_ARCS,
                    FLAGSHIP_CHAPTER_OUTLINE,
                    FLAGSHIP_ROMANCE_PROGRESSION,
                    FLAGSHIP_VISUAL_DIRECTION
                )
                if "story_structure" not in res["module_data"]:
                    res["module_data"]["story_structure"] = json.loads(json.dumps(FLAGSHIP_STORY_STRUCTURE))
                if "season_arcs" not in res["module_data"]:
                    res["module_data"]["season_arcs"] = json.loads(json.dumps(FLAGSHIP_SEASON_ARCS))
                if "chapter_outline" not in res["module_data"]:
                    res["module_data"]["chapter_outline"] = json.loads(json.dumps(FLAGSHIP_CHAPTER_OUTLINE))
                if "romance_progression" not in res["module_data"]:
                    res["module_data"]["romance_progression"] = json.loads(json.dumps(FLAGSHIP_ROMANCE_PROGRESSION))
                if "visual_direction" not in res["module_data"]:
                    res["module_data"]["visual_direction"] = json.loads(json.dumps(FLAGSHIP_VISUAL_DIRECTION))
            except Exception:
                pass
        except Exception:
            pass
    return res


def list_series_bibles() -> List[Dict[str, Any]]:
    """Lists all saved series bibles ordered by last update with metadata and module readiness."""
    init_series_bible_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
        SELECT id, slug, title, logline, tropes_json, format_profile_json, module_data_json, cover_image, updated_at 
        FROM series_bibles 
        WHERE slug NOT LIKE 'phase4-test-%' AND slug NOT LIKE 'phase3-proj-%' AND slug NOT LIKE 'temp-test-%'
        ORDER BY updated_at DESC
    """)
    rows = c.fetchall()
    conn.close()

    result = []
    mod_keys = [
        "character_bible", "relationships", "worldbuilding", 
        "political_system", "magic_system", "story_structure", 
        "season_arcs", "chapter_outline", "romance_progression", "visual_direction"
    ]

    for r in rows:
        mod = {}
        try:
            mod = json.loads(r["module_data_json"] or "{}")
        except Exception:
            mod = {}
        tropes = []
        try:
            tropes = json.loads(r["tropes_json"] or "[]")
        except Exception:
            tropes = []
        fmt = {}
        try:
            fmt = json.loads(r["format_profile_json"] or "{}")
        except Exception:
            fmt = {}

        completed_count = sum(1 for k in mod_keys if k in mod and mod[k]) + (1 if r["logline"] else 0)

        pipeline_info = None
        try:
            from db.db_pipeline import get_project_pipeline
            pipeline_info = get_project_pipeline(r["slug"])
        except Exception:
            pass

        result.append({
            "id": r["id"],
            "slug": r["slug"],
            "title": r["title"],
            "logline": r["logline"],
            "tropes": tropes,
            "format_profile": fmt,
            "modules_completed": completed_count,
            "total_modules": 11,
            "pipeline": pipeline_info,
            "cover_image": r["cover_image"] if "cover_image" in r.keys() else "",
            "updated_at": r["updated_at"]
        })
    return result


def clone_series_bible(source_slug: str, new_title: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """Duplicates an existing series bible into a new distinct project branch."""
    source = get_series_bible(source_slug)
    if not source:
        return None

    title = new_title or f"{source['title']} (Branch)"
    new_slug = slugify(title)
    
    # Ensure slug uniqueness
    counter = 1
    base_slug = new_slug
    while get_series_bible(new_slug):
        new_slug = f"{base_slug}-{counter}"
        counter += 1

    cloned_data = {
        "slug": new_slug,
        "title": title,
        "logline": source.get("logline", ""),
        "premise": source.get("premise", ""),
        "setting": source.get("setting", ""),
        "conflict": source.get("conflict", ""),
        "themes": source.get("themes", []),
        "demographics": source.get("demographics", {}),
        "tropes": source.get("tropes", []),
        "format_profile": source.get("format_profile", {}),
        "buyer_psychology": source.get("buyer_psychology", {}),
        "module_data": source.get("module_data", {}),
        "cover_image": source.get("cover_image", "")
    }

    return save_series_bible(cloned_data)


def update_series_cover(slug: str, cover_image: str) -> bool:
    """Updates only the cover image path for a specific series bible."""
    init_series_bible_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("UPDATE series_bibles SET cover_image = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?", (cover_image, slug))
    affected = c.rowcount > 0
    conn.commit()
    conn.close()
    return affected


def delete_series_bible(slug: str) -> bool:
    """Deletes a series bible entry."""
    init_series_bible_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("DELETE FROM series_bibles WHERE slug = ?", (slug,))
    conn.commit()
    deleted = c.rowcount > 0
    conn.close()
    return deleted


# Pre-seed default benchmark concept if table is empty
def seed_default_series_bible_if_empty():
    init_series_bible_table()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) as cnt FROM series_bibles")
    cnt = c.fetchone()["cnt"]
    conn.close()

    if cnt == 0:
        save_series_bible({
            "slug": "rewrite-the-gallows",
            "title": "Rewrite the Gallows: A Reincarnated Villainess Memoir",
            "logline": "Awakening on the eve of her royal execution, an exiled noblewoman weaponizes a loveless political marriage with a feared frontier duke to dismantle the corrupt court that scripted her doom.",
            "premise": "When she regains memories of her previous life moments before the crown prince stages her public denunciation, she realizes she has reincarnated as the tragic villainess of an imperial court tragedy. Instead of begging for mercy or fleeing into exile, she invokes an ancient imperial charter and proposes an immediate arranged marriage of convenience to the reclusive 'Monster of the North'—trading her modern economic logistics and statecraft secrets for military sovereignty. What begins as a cold, strictly professional contract becomes a high-stakes chess match against royal assassins, treacherous vassals, and an unexpectedly observant husband who discovers that his 'wicked' bride is the most dangerous strategist in the empire.",
            "setting": "The Eisenwald Empire: A decadent Late-Rococo imperial capital rotting from debt, contrasted sharply with the frigid, militarized Northern Marches. Gaslit chandeliers, silk court dresses with hidden poison pockets, and snow-swept obsidian fortress bastions. Pre-industrial steam logistics, black powder court flintlocks, runic grain storage.",
            "conflict": "External Deadline: The Emperor will die in 365 days, leaving the throne to the sadistic Crown Prince who signed her death warrant. She must forge the Northern Duchy into an economically untouchable military powerhouse before the succession war erupts.\n\nInternal Stakes: She must conquer her lingering trauma of being betrayed by everyone she trusted in her past life, learning that genuine partnership requires vulnerability she swore she'd never risk again.",
            "themes": [
                {"title": "Agency Over Destiny", "desc": "Refusing to play the scripted sacrificial lamb; using intelligence, financial acumen, and contractual law as lethal weapons."},
                {"title": "Pragmatism vs. Sincerity", "desc": "Love cannot be demanded by royal decree; true romantic devotion is earned through shared trials, competence, and mutual protection."},
                {"title": "The Price of Retribution", "desc": "Dismantling an empire without burning down the innocent subjects caught in the crossfire."}
            ],
            "demographics": {
                "target_demographic": "Female 18–34, Fantasy Manga & Webtoon readers",
                "tone_corridor": "Ruthless Statecraft & Slow-Burn Chemistry",
                "primary_platforms": "Webtoon Vertical Scroll, Amazon KDP Print Tankobon"
            },
            "tropes": ["Villainess", "Reincarnation", "Political Marriage"],
            "format_profile": {
                "label": "Manga Tankobon (Softcover)",
                "trim": "5\" x 7.5\" Tankobon Trim",
                "pages": "192–208 Pages",
                "price": "$12.99 – $14.99"
            },
            "buyer_psychology": {
                "why_it_sells": "Competency porn and mutual strategic respect satisfy high reader fatigue with passive heroines and arbitrary miscommunication tropes.",
                "cliche_trap": "Avoid turning the male lead into an immediate docile puppy; keep him a formidable peer.",
                "niche_craving": "Two brilliant adults who treat their marriage as an ironclad corporate merger before falling deeply in love."
            }
        })
