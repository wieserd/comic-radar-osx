"""
Comic Radar OS - User Workspace Database Engine (db_workspace.py)
Manages user-created permanent assets in workspace.db:
- Forensic Snapshots (ASIN Intelligence Lab starred moments)
- My Books (Creator Catalog HQ portfolio tracking)
- Idea Vault (Counter-engineered concept blueprints)
- Book Hypotheses (Experiment formulation & attribution)
- Starred Favorites (Creators and Publishers)

This database is NEVER flushed or wiped when transient scrape telemetry is cleared.
"""
import sqlite3
import datetime
import json
import re
from typing import Optional, List, Dict, Any
from core.config import WORKSPACE_DB_PATH

# Domain module re-exports for backwards compatibility
from db.db_blueprints import (
    archive_blueprints,
    get_archived_blueprints,
    toggle_blueprint_favorite,
)
from db.db_portfolio import (
    add_or_update_my_book,
    get_my_books,
    get_my_book_by_asin,
    delete_my_book,
    update_my_book_notes,
    normalize_series_slug,
    upsert_series_catalog,
    upsert_series_volume,
    get_series_with_volumes,
    get_series_for_asin,
    list_all_tracked_series,
)
from db.db_comic_ontology import init_comic_ontology_tables
from db.db_historical_warehouse import init_historical_warehouse_tables
from db.db_screentones import init_screentones_tables

def get_workspace_connection():
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_workspace_db():
    conn = get_workspace_connection()
    c = conn.cursor()

    # 1. Concept Blueprints / Idea Vault
    c.execute("""
    CREATE TABLE IF NOT EXISTS blueprints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_key TEXT NOT NULL,
        title TEXT NOT NULL,
        badge TEXT,
        premise TEXT,
        format TEXT,
        price TEXT,
        est_royalty TEXT,
        target_velocity TEXT,
        strategy TEXT,
        is_favorite INTEGER DEFAULT 0,
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_blueprints_title ON blueprints(title)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_blueprints_fav ON blueprints(is_favorite)")

    # 2. My Books (Creator Catalog HQ)
    c.execute("""
    CREATE TABLE IF NOT EXISTS my_books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asin TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        author TEXT,
        format TEXT,
        price REAL,
        rating REAL,
        reviews_count INTEGER,
        image_url TEXT,
        url TEXT,
        bsr_rank INTEGER,
        category_key TEXT DEFAULT 'comics',
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_my_books_asin ON my_books(asin)")

    # 3. Forensic Snapshots Archive
    c.execute("""
    CREATE TABLE IF NOT EXISTS forensic_snapshots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asin TEXT NOT NULL,
        title TEXT NOT NULL,
        author TEXT,
        format TEXT,
        price REAL,
        bsr_rank INTEGER,
        rating REAL,
        reviews_count INTEGER,
        image_url TEXT,
        url TEXT,
        full_report_json TEXT,
        notes TEXT,
        is_model INTEGER DEFAULT 0,
        is_cold_storage INTEGER DEFAULT 0,
        snapshot_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_asin ON forensic_snapshots(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_model ON forensic_snapshots(is_model)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_cold ON forensic_snapshots(is_cold_storage)")

    # 4. Book Hypotheses & Model Attribution
    c.execute("""
    CREATE TABLE IF NOT EXISTS book_hypotheses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        my_book_asin TEXT NOT NULL,
        title TEXT NOT NULL,
        linked_snapshot_ids TEXT DEFAULT '[]',
        attributions TEXT DEFAULT '{}',
        unique_twist TEXT,
        hypothesis_text TEXT,
        status TEXT DEFAULT 'active',
        retrospective_notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_hypotheses_book ON book_hypotheses(my_book_asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_hypotheses_status ON book_hypotheses(status)")

    # 5. Favorite Creators
    c.execute("""
    CREATE TABLE IF NOT EXISTS favorite_creators (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        primary_role TEXT DEFAULT 'Creator',
        publisher TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_creators_name ON favorite_creators(name)")

    # 6. Favorite Publishers
    c.execute("""
    CREATE TABLE IF NOT EXISTS favorite_publishers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        category TEXT DEFAULT 'Comic',
        tier TEXT DEFAULT 'Major',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_publishers_name ON favorite_publishers(name)")

    # 7. Series Catalog & Volume Tracking Engine
    c.execute("""
    CREATE TABLE IF NOT EXISTS series_catalog (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        series_slug TEXT UNIQUE NOT NULL,
        series_title TEXT NOT NULL,
        author TEXT DEFAULT '',
        publisher TEXT DEFAULT '',
        total_volumes_known INTEGER DEFAULT 1,
        latest_volume_num REAL DEFAULT 1.0,
        has_preorder INTEGER DEFAULT 0,
        amazon_series_url TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_series_slug ON series_catalog(series_slug)")

    c.execute("""
    CREATE TABLE IF NOT EXISTS series_volumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        series_slug TEXT NOT NULL,
        volume_number REAL NOT NULL,
        asin TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        price REAL DEFAULT 0.0,
        format TEXT DEFAULT 'Paperback',
        cover_url TEXT DEFAULT '',
        rating REAL DEFAULT 0.0,
        reviews_count INTEGER DEFAULT 0,
        bsr_rank INTEGER DEFAULT 0,
        publication_date TEXT DEFAULT '',
        is_preorder INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_series_vols_slug ON series_volumes(series_slug)")
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_series_vols_asin ON series_volumes(asin)")

    # 10. Hierarchical Comic Ontology (Layer B)
    init_comic_ontology_tables(conn)

    # 11. Historical Time-Series Warehouse (Layer C)
    init_historical_warehouse_tables(conn)

    # 12. Arbitrary Saved Search Queries & Telemetry Filters (Sprint 1)
    c.execute("""
    CREATE TABLE IF NOT EXISTS saved_search_queries (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        query_text TEXT DEFAULT '',
        category_key TEXT DEFAULT 'comics_main',
        min_rank INTEGER DEFAULT 0,
        max_rank INTEGER DEFAULT 0,
        min_price REAL DEFAULT 0.0,
        max_price REAL DEFAULT 0.0,
        trope_filter TEXT DEFAULT '',
        format_filter TEXT DEFAULT '',
        sort_by TEXT DEFAULT 'rank_asc',
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    # 13. Weekly Market Intelligence Digests (Sprint 1)
    c.execute("""
    CREATE TABLE IF NOT EXISTS weekly_market_digests (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        week_label TEXT UNIQUE NOT NULL,
        generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        title TEXT NOT NULL,
        summary_markdown TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        metrics_summary_json TEXT DEFAULT '{}'
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_weekly_digest_label ON weekly_market_digests(week_label)")

    init_screentones_tables(conn)

    conn.commit()
    conn.close()

# ----------------- FORENSIC SNAPSHOTS -----------------
def save_forensic_snapshot(data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    asin = data.get("asin", "").strip().upper()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    report_payload = data.get("full_report") or data
    if isinstance(report_payload, dict):
        report_str = json.dumps(report_payload, ensure_ascii=False)
    else:
        report_str = str(report_payload)

    c.execute("""
        INSERT INTO forensic_snapshots (
            asin, title, author, format, price, bsr_rank, rating,
            reviews_count, image_url, url, full_report_json, notes, snapshot_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        asin,
        data.get("title") or "Unknown Bestseller",
        data.get("author") or "Unknown Author",
        data.get("format") or "Paperback",
        data.get("price") or 0.0,
        data.get("bsr_rank") or data.get("rank") or 0,
        data.get("rating") or 0.0,
        data.get("reviews_count") or 0,
        data.get("image_url") or "",
        data.get("url") or f"https://www.amazon.com/dp/{asin}",
        report_str,
        data.get("notes") or "",
        now
    ))
    new_id = c.lastrowid
    conn.commit()
    conn.close()
    return get_forensic_snapshot_by_id(new_id)

def get_forensic_snapshots(asin: str = None, search: str = None, model_only: bool = False, cold_storage: bool = False, include_all: bool = False) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    query = "SELECT id, asin, title, author, format, price, bsr_rank, rating, reviews_count, image_url, url, notes, is_model, is_cold_storage, snapshot_at FROM forensic_snapshots WHERE 1=1"
    params = []

    if asin:
        query += " AND asin = ?"
        params.append(asin.strip().upper())
    if model_only:
        query += " AND is_model = 1"
    if not include_all:
        if cold_storage:
            query += " AND is_cold_storage = 1"
        else:
            query += " AND (is_cold_storage = 0 OR is_cold_storage IS NULL)"
    if search:
        query += " AND (title LIKE ? OR author LIKE ? OR notes LIKE ?)"
        s = f"%{search}%"
        params.extend([s, s, s])

    query += " ORDER BY snapshot_at DESC"
    c.execute(query, params)
    snapshots = [dict(row) for row in c.fetchall()]
    conn.close()
    return snapshots

def get_snapshots_counts() -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE (is_cold_storage = 0 OR is_cold_storage IS NULL)")
    active_cnt = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE is_cold_storage = 1")
    cold_cnt = c.fetchone()[0]
    c.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE is_model = 1")
    model_cnt = c.fetchone()[0]
    conn.close()
    return {
        "active": active_cnt,
        "cold_storage": cold_cnt,
        "models": model_cnt,
        "total": active_cnt + cold_cnt
    }

def toggle_snapshot_cold_storage(snapshot_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT is_cold_storage FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = c.fetchone()
    if not row:
        conn.close()
        return False
    current_val = row["is_cold_storage"] if "is_cold_storage" in row.keys() and row["is_cold_storage"] is not None else 0
    new_val = 1 if not current_val else 0
    c.execute("UPDATE forensic_snapshots SET is_cold_storage = ? WHERE id = ?", (new_val, snapshot_id))
    conn.commit()
    conn.close()
    return bool(new_val)

def get_forensic_snapshot_by_id(snapshot_id: int) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    res = dict(row)
    try:
        res["full_report"] = json.loads(res.get("full_report_json", "{}"))
    except Exception:
        res["full_report"] = {}
    return res

def toggle_snapshot_model(snapshot_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT is_model FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = c.fetchone()
    if not row:
        conn.close()
        return False
    new_val = 1 if not row["is_model"] else 0
    c.execute("UPDATE forensic_snapshots SET is_model = ? WHERE id = ?", (new_val, snapshot_id))
    conn.commit()
    conn.close()
    return bool(new_val)

def delete_forensic_snapshot(snapshot_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("DELETE FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def update_snapshot_notes(snapshot_id: int, notes: str) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("UPDATE forensic_snapshots SET notes = ? WHERE id = ?", (notes, snapshot_id))
    updated = c.rowcount > 0
    conn.commit()
    conn.close()
    return updated

def get_forensic_snapshots_for_export(snapshot_ids: list = None) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    if snapshot_ids:
        placeholders = ",".join(["?"] * len(snapshot_ids))
        c.execute(f"SELECT * FROM forensic_snapshots WHERE id IN ({placeholders}) ORDER BY snapshot_at DESC", snapshot_ids)
    else:
        c.execute("SELECT * FROM forensic_snapshots ORDER BY snapshot_at DESC")
    rows = c.fetchall()
    conn.close()
    results = []
    for row in rows:
        item = dict(row)
        try:
            item["full_report"] = json.loads(item.get("full_report_json", "{}"))
        except Exception:
            item["full_report"] = {}
        item.pop("full_report_json", None)
        results.append(item)
    return results

def import_forensic_snapshots(snapshots_data: list) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    imported_count = 0
    errors = []
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    for idx, s in enumerate(snapshots_data):
        try:
            asin = str(s.get("asin", "")).strip().upper()
            if not asin:
                errors.append(f"Item #{idx+1}: Missing ASIN")
                continue
            title = s.get("title") or "Imported Bestseller"
            author = s.get("author") or "Unknown Author"
            fmt = s.get("format") or "Paperback"
            price = float(s.get("price") or 0.0)
            bsr = int(s.get("bsr_rank") or s.get("rank") or 0)
            rating = float(s.get("rating") or 0.0)
            rev_cnt = int(s.get("reviews_count") or 0)
            img = s.get("image_url") or ""
            url = s.get("url") or f"https://www.amazon.com/dp/{asin}"
            notes = s.get("notes") or ""
            is_model = int(s.get("is_model") or 0)
            snap_time = s.get("snapshot_at") or now

            report = s.get("full_report") or s.get("full_report_json") or {}
            if isinstance(report, dict):
                report_str = json.dumps(report, ensure_ascii=False)
            else:
                report_str = str(report)

            c.execute("""
                INSERT INTO forensic_snapshots (
                    asin, title, author, format, price, bsr_rank, rating,
                    reviews_count, image_url, url, full_report_json, notes,
                    is_model, is_cold_storage, snapshot_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
            """, (asin, title, author, fmt, price, bsr, rating, rev_cnt, img, url, report_str, notes, is_model, snap_time))
            imported_count += 1
        except Exception as e:
            errors.append(f"Item #{idx+1} ({s.get('asin', '?')}): {str(e)}")

    conn.commit()
    conn.close()
    return {"success": True, "imported_count": imported_count, "errors": errors}

# ----------------- BOOK HYPOTHESES -----------------
def save_book_hypothesis(data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    linked_ids = data.get("linked_snapshot_ids", [])
    linked_str = json.dumps(linked_ids) if isinstance(linked_ids, list) else str(linked_ids or "[]")

    attrs = data.get("attributions", {})
    attrs_str = json.dumps(attrs, ensure_ascii=False) if isinstance(attrs, (dict, list)) else str(attrs or "{}")

    c.execute("""
        INSERT INTO book_hypotheses (
            my_book_asin, title, linked_snapshot_ids, attributions,
            unique_twist, hypothesis_text, status, retrospective_notes,
            created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        data.get("my_book_asin", "").strip().upper(),
        data.get("title", "Untitled Hypothesis").strip(),
        linked_str,
        attrs_str,
        data.get("unique_twist", "").strip(),
        data.get("hypothesis_text", "").strip(),
        data.get("status", "active"),
        data.get("retrospective_notes", "").strip(),
        now,
        now
    ))
    new_id = c.lastrowid
    conn.commit()
    conn.close()
    return get_book_hypothesis_by_id(new_id)

def get_book_hypotheses(status: str = None, my_book_asin: str = None) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    query = "SELECT * FROM book_hypotheses WHERE 1=1"
    params = []

    if status and status != "ALL":
        query += " AND status = ?"
        params.append(status)

    if my_book_asin:
        query += " AND my_book_asin = ?"
        params.append(my_book_asin.strip().upper())

    query += " ORDER BY updated_at DESC"
    c.execute(query, params)
    rows = c.fetchall()
    conn.close()

    results = []
    for r in rows:
        item = dict(r)
        try:
            item["linked_snapshot_ids"] = json.loads(item.get("linked_snapshot_ids") or "[]")
        except Exception:
            item["linked_snapshot_ids"] = []
        try:
            item["attributions"] = json.loads(item.get("attributions") or "{}")
        except Exception:
            item["attributions"] = {}
        results.append(item)
    return results

def get_models_preview(snapshot_ids: list) -> list:
    if not snapshot_ids:
        return []
    conn = get_workspace_connection()
    c = conn.cursor()
    placeholders = ",".join(["?"] * len(snapshot_ids))
    c.execute(f"SELECT id, asin, title, author, price, bsr_rank, image_url FROM forensic_snapshots WHERE id IN ({placeholders})", snapshot_ids)
    rows = c.fetchall()
    conn.close()
    return [dict(r) for r in rows]

def get_book_hypothesis_by_id(hypothesis_id: int) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM book_hypotheses WHERE id = ?", (hypothesis_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    item = dict(row)
    try:
        item["linked_snapshot_ids"] = json.loads(item.get("linked_snapshot_ids") or "[]")
    except Exception:
        item["linked_snapshot_ids"] = []
    try:
        item["attributions"] = json.loads(item.get("attributions") or "{}")
    except Exception:
        item["attributions"] = {}
    return item

def update_book_hypothesis(hypothesis_id: int, data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    fields = []
    params = []

    if "title" in data:
        fields.append("title = ?")
        params.append(data["title"].strip())
    if "my_book_asin" in data:
        fields.append("my_book_asin = ?")
        params.append(data["my_book_asin"].strip().upper())
    if "unique_twist" in data:
        fields.append("unique_twist = ?")
        params.append(data["unique_twist"].strip())
    if "hypothesis_text" in data:
        fields.append("hypothesis_text = ?")
        params.append(data["hypothesis_text"].strip())
    if "status" in data:
        fields.append("status = ?")
        params.append(data["status"])
    if "retrospective_notes" in data:
        fields.append("retrospective_notes = ?")
        params.append(data["retrospective_notes"].strip())
    if "linked_snapshot_ids" in data:
        fields.append("linked_snapshot_ids = ?")
        params.append(json.dumps(data["linked_snapshot_ids"]))
    if "attributions" in data:
        fields.append("attributions = ?")
        params.append(json.dumps(data["attributions"], ensure_ascii=False))

    fields.append("updated_at = ?")
    params.append(now)

    params.append(hypothesis_id)
    query = f"UPDATE book_hypotheses SET {', '.join(fields)} WHERE id = ?"
    c.execute(query, params)
    conn.commit()
    conn.close()
    return get_book_hypothesis_by_id(hypothesis_id)

def delete_book_hypothesis(hypothesis_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("DELETE FROM book_hypotheses WHERE id = ?", (hypothesis_id,))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

# ----------------- FAVORITES (CREATORS & PUBLISHERS) -----------------
def get_favorite_creators() -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM favorite_creators ORDER BY name ASC")
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows

def is_creator_favorite(name: str) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT id FROM favorite_creators WHERE LOWER(name) = LOWER(?)", (name.strip(),))
    row = c.fetchone()
    conn.close()
    return bool(row)

def toggle_favorite_creator(name: str, primary_role: str = "Creator", publisher: str = "") -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    clean_name = name.strip()
    c.execute("SELECT id FROM favorite_creators WHERE LOWER(name) = LOWER(?)", (clean_name,))
    existing = c.fetchone()

    if existing:
        c.execute("DELETE FROM favorite_creators WHERE id = ?", (existing["id"],))
        is_starred = False
    else:
        c.execute("""
            INSERT INTO favorite_creators (name, primary_role, publisher)
            VALUES (?, ?, ?)
        """, (clean_name, primary_role or "Creator", publisher or ""))
        is_starred = True

    conn.commit()
    conn.close()
    return {"name": clean_name, "is_starred": is_starred}

def get_favorite_publishers() -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT id, name, category, tier, created_at FROM favorite_publishers ORDER BY name ASC")
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows

def is_publisher_favorite(name: str) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT id FROM favorite_publishers WHERE LOWER(name) = LOWER(?)", (name.strip(),))
    row = c.fetchone()
    conn.close()
    return bool(row)

def toggle_favorite_publisher(name: str, category: str = "Comic", tier: str = "Major") -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    clean_name = name.strip()
    c.execute("SELECT id FROM favorite_publishers WHERE LOWER(name) = LOWER(?)", (clean_name,))
    existing = c.fetchone()
    if existing:
        c.execute("DELETE FROM favorite_publishers WHERE id = ?", (existing["id"],))
        is_starred = False
    else:
        c.execute("INSERT INTO favorite_publishers (name, category, tier) VALUES (?, ?, ?)", (clean_name, category or "Comic", tier or "Major"))
        is_starred = True
    conn.commit()
    conn.close()
    return {"name": clean_name, "is_starred": is_starred}


# ----------------- SAVED SEARCH QUERIES -----------------
def save_search_query(data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    name = (data.get("name") or "Unnamed Search").strip()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    c.execute("""
        INSERT INTO saved_search_queries (
            name, query_text, category_key, min_rank, max_rank,
            min_price, max_price, trope_filter, format_filter,
            sort_by, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        name,
        data.get("query_text", ""),
        data.get("category_key", "comics_main"),
        int(data.get("min_rank", 0) or 0),
        int(data.get("max_rank", 0) or 0),
        float(data.get("min_price", 0.0) or 0.0),
        float(data.get("max_price", 0.0) or 0.0),
        data.get("trope_filter", ""),
        data.get("format_filter", ""),
        data.get("sort_by", "rank_asc"),
        data.get("notes", ""),
        now,
        now
    ))
    search_id = c.lastrowid
    conn.commit()
    conn.close()
    return {"id": search_id, "name": name, "created_at": now}


def list_saved_search_queries() -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM saved_search_queries ORDER BY created_at DESC")
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def get_saved_search_query(search_id: int) -> Optional[dict]:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM saved_search_queries WHERE id = ?", (search_id,))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None


def delete_saved_search_query(search_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("DELETE FROM saved_search_queries WHERE id = ?", (search_id,))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


# ----------------- WEEKLY MARKET DIGESTS -----------------
def save_weekly_digest(data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    week_label = data.get("week_label") or datetime.datetime.now().strftime("%Y-W%W")
    payload = data.get("payload") or {}
    metrics = data.get("metrics_summary") or {}

    c.execute("""
        INSERT INTO weekly_market_digests (
            week_label, generated_at, title, summary_markdown,
            payload_json, metrics_summary_json
        ) VALUES (?, ?, ?, ?, ?, ?)
        ON CONFLICT(week_label) DO UPDATE SET
            generated_at = excluded.generated_at,
            title = excluded.title,
            summary_markdown = excluded.summary_markdown,
            payload_json = excluded.payload_json,
            metrics_summary_json = excluded.metrics_summary_json
    """, (
        week_label,
        now,
        data.get("title") or f"Weekly Comic Market Intelligence Brief ({week_label})",
        data.get("summary_markdown", ""),
        json.dumps(payload, ensure_ascii=False) if isinstance(payload, dict) else str(payload),
        json.dumps(metrics, ensure_ascii=False) if isinstance(metrics, dict) else str(metrics)
    ))
    digest_id = c.lastrowid
    conn.commit()
    conn.close()
    return {"id": digest_id, "week_label": week_label, "generated_at": now}


def list_weekly_digests(limit: int = 20) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("""
        SELECT id, week_label, generated_at, title, summary_markdown, metrics_summary_json
        FROM weekly_market_digests
        ORDER BY week_label DESC
        LIMIT ?
    """, (limit,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def get_weekly_digest(digest_id: int) -> Optional[dict]:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM weekly_market_digests WHERE id = ?", (digest_id,))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    d = dict(row)
    try:
        d["payload"] = json.loads(d.get("payload_json", "{}"))
    except Exception:
        d["payload"] = {}
    try:
        d["metrics_summary"] = json.loads(d.get("metrics_summary_json", "{}"))
    except Exception:
        d["metrics_summary"] = {}
    return d


