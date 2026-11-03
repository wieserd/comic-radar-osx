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
from core.config import WORKSPACE_DB_PATH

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

    conn.commit()
    conn.close()

# ----------------- BLUEPRINTS (IDEA VAULT) -----------------
def archive_blueprints(category_key: str, blueprints: list) -> int:
    if not blueprints:
        return 0
    conn = get_workspace_connection()
    c = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    saved_count = 0

    for bp in blueprints:
        c.execute("""
        INSERT INTO blueprints (
            category_key, title, badge, premise, format, price,
            est_royalty, target_velocity, strategy, notes, created_at, last_seen_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(title) DO UPDATE SET
            last_seen_at = excluded.last_seen_at,
            price = excluded.price,
            est_royalty = excluded.est_royalty,
            target_velocity = excluded.target_velocity,
            strategy = excluded.strategy,
            notes = excluded.notes
        """, (
            category_key,
            bp.get("title", ""),
            bp.get("badge", ""),
            bp.get("premise", ""),
            bp.get("format", ""),
            bp.get("price", ""),
            bp.get("est_royalty", ""),
            bp.get("target_velocity", ""),
            bp.get("strategy", ""),
            bp.get("notes", ""),
            now,
            now
        ))
        saved_count += 1

    conn.commit()
    conn.close()
    return saved_count

def get_archived_blueprints(category_key: str = None, favorites_only: bool = False, search: str = None) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    query = "SELECT * FROM blueprints WHERE 1=1"
    params = []

    if category_key and category_key != "ALL":
        query += " AND category_key = ?"
        params.append(category_key)

    if favorites_only:
        query += " AND is_favorite = 1"

    if search:
        query += " AND (title LIKE ? OR premise LIKE ? OR format LIKE ?)"
        s = f"%{search}%"
        params.extend([s, s, s])

    query += " ORDER BY is_favorite DESC, last_seen_at DESC"
    c.execute(query, params)
    blueprints = [dict(row) for row in c.fetchall()]
    conn.close()
    return blueprints

def toggle_blueprint_favorite(blueprint_id: int) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT is_favorite FROM blueprints WHERE id = ?", (blueprint_id,))
    row = c.fetchone()
    if not row:
        conn.close()
        return False
    new_fav = 1 if row["is_favorite"] == 0 else 0
    c.execute("UPDATE blueprints SET is_favorite = ? WHERE id = ?", (new_fav, blueprint_id))
    conn.commit()
    conn.close()
    return bool(new_fav)

# ----------------- MY BOOKS (CREATOR CATALOG HQ) -----------------
def add_or_update_my_book(book_data: dict) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    asin = book_data.get("asin", "").strip().upper()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    c.execute("SELECT id, notes FROM my_books WHERE asin = ?", (asin,))
    existing = c.fetchone()

    if existing:
        notes = book_data.get("notes") if "notes" in book_data else existing["notes"]
        c.execute("""
            UPDATE my_books SET
                title = ?, author = ?, format = ?, price = ?, rating = ?,
                reviews_count = ?, image_url = ?, url = ?, bsr_rank = ?,
                category_key = ?, notes = ?, updated_at = ?
            WHERE asin = ?
        """, (
            book_data.get("title", ""),
            book_data.get("author", ""),
            book_data.get("format", ""),
            book_data.get("price"),
            book_data.get("rating"),
            book_data.get("reviews_count"),
            book_data.get("image_url", ""),
            book_data.get("url", ""),
            book_data.get("bsr_rank") or book_data.get("rank"),
            book_data.get("category_key", "comics"),
            notes,
            now,
            asin
        ))
    else:
        c.execute("""
            INSERT INTO my_books (
                asin, title, author, format, price, rating, reviews_count,
                image_url, url, bsr_rank, category_key, notes, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            asin,
            book_data.get("title", "Unknown Title"),
            book_data.get("author", "Self-Published"),
            book_data.get("format", "Paperback"),
            book_data.get("price", 0.0),
            book_data.get("rating", 0.0),
            book_data.get("reviews_count", 0),
            book_data.get("image_url", ""),
            book_data.get("url", f"https://www.amazon.com/dp/{asin}"),
            book_data.get("bsr_rank") or book_data.get("rank", 0),
            book_data.get("category_key", "comics"),
            book_data.get("notes", ""),
            now,
            now
        ))

    conn.commit()
    conn.close()
    return get_my_book_by_asin(asin)

def get_my_books() -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM my_books ORDER BY updated_at DESC")
    books = [dict(row) for row in c.fetchall()]
    conn.close()
    return books

def get_my_book_by_asin(asin: str) -> dict:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None

def delete_my_book(asin: str) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("DELETE FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def update_my_book_notes(asin: str, notes: str) -> bool:
    conn = get_workspace_connection()
    c = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    c.execute("""
        UPDATE my_books 
        SET notes = ?, updated_at = ? 
        WHERE asin = ?
    """, (notes, now, asin.strip().upper()))
    updated = c.rowcount > 0
    conn.commit()
    conn.close()
    return updated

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

# ----------------- SERIES CATALOG & VOLUME TRACKING -----------------
def normalize_series_slug(title: str) -> str:
    if not title:
        return "unknown-series"
    clean = title.lower().replace("/", "-")
    clean = re.sub(r"[^\w\s-]", "", clean)
    return re.sub(r"[-\s]+", "-", clean).strip("-")

def upsert_series_catalog(series_title: str, author: str = "", publisher: str = "", total_volumes: int = 1, amazon_url: str = "") -> dict:
    slug = normalize_series_slug(series_title)
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM series_catalog WHERE series_slug = ?", (slug,))
    existing = c.fetchone()
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    if existing:
        cur_total = existing["total_volumes_known"]
        new_total = max(cur_total, total_volumes)
        c.execute("""
            UPDATE series_catalog
            SET total_volumes_known = ?,
                author = COALESCE(NULLIF(?, ''), author),
                publisher = COALESCE(NULLIF(?, ''), publisher),
                amazon_series_url = COALESCE(NULLIF(?, ''), amazon_series_url),
                last_checked_at = ?
            WHERE series_slug = ?
        """, (new_total, author, publisher, amazon_url, now_str, slug))
    else:
        c.execute("""
            INSERT INTO series_catalog (
                series_slug, series_title, author, publisher, total_volumes_known, amazon_series_url, last_checked_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (slug, series_title.strip(), author.strip(), publisher.strip(), max(1, total_volumes), amazon_url.strip(), now_str))

    conn.commit()
    c.execute("SELECT * FROM series_catalog WHERE series_slug = ?", (slug,))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else {}

def upsert_series_volume(series_slug: str, vol_data: dict) -> dict:
    asin = (vol_data.get("asin") or "").strip().upper()
    if not asin or not series_slug:
        return {"success": False, "is_new": False}

    vol_num = float(vol_data.get("volume_number", 1.0))
    title = vol_data.get("title", f"Volume {vol_num}")
    price = float(vol_data.get("price") or 0.0)
    fmt = vol_data.get("format", "Paperback")
    cover = vol_data.get("cover_url", "")
    rating = float(vol_data.get("rating") or 0.0)
    revs = int(vol_data.get("reviews_count") or 0)
    rank = int(vol_data.get("bsr_rank") or 0)
    pub_date = str(vol_data.get("publication_date") or "")
    is_pre = 1 if vol_data.get("is_preorder") else 0
    now_str = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT id, price, bsr_rank FROM series_volumes WHERE asin = ?", (asin,))
    existing = c.fetchone()
    is_new = existing is None

    if is_new:
        c.execute("""
            INSERT INTO series_volumes (
                series_slug, volume_number, asin, title, price, format, cover_url,
                rating, reviews_count, bsr_rank, publication_date, is_preorder, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (series_slug, vol_num, asin, title, price, fmt, cover, rating, revs, rank, pub_date, is_pre, now_str, now_str))
    else:
        c.execute("""
            UPDATE series_volumes
            SET price = CASE WHEN ? > 0 THEN ? ELSE price END,
                bsr_rank = CASE WHEN ? > 0 THEN ? ELSE bsr_rank END,
                rating = CASE WHEN ? > 0 THEN ? ELSE rating END,
                reviews_count = CASE WHEN ? > 0 THEN ? ELSE reviews_count END,
                cover_url = COALESCE(NULLIF(?, ''), cover_url),
                is_preorder = ?,
                updated_at = ?
            WHERE asin = ?
        """, (price, price, rank, rank, rating, rating, revs, revs, cover, is_pre, now_str, asin))

    # Update latest volume and total count in series_catalog
    c.execute("""
        UPDATE series_catalog
        SET latest_volume_num = (SELECT MAX(volume_number) FROM series_volumes WHERE series_slug = ?),
            total_volumes_known = MAX(total_volumes_known, (SELECT COUNT(*) FROM series_volumes WHERE series_slug = ?)),
            has_preorder = (SELECT CASE WHEN COUNT(*) > 0 THEN 1 ELSE 0 END FROM series_volumes WHERE series_slug = ? AND is_preorder = 1),
            last_checked_at = ?
        WHERE series_slug = ?
    """, (series_slug, series_slug, series_slug, now_str, series_slug))

    conn.commit()
    conn.close()
    return {"success": True, "is_new": is_new, "asin": asin, "volume_number": vol_num}

def get_series_with_volumes(series_slug: str) -> dict:
    if not series_slug:
        return None
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM series_catalog WHERE series_slug = ? OR LOWER(series_title) = LOWER(?)", (series_slug, series_slug))
    s_row = c.fetchone()
    if not s_row:
        conn.close()
        return None

    series = dict(s_row)
    c.execute("""
        SELECT * FROM series_volumes
        WHERE series_slug = ?
        ORDER BY volume_number ASC
    """, (series["series_slug"],))
    volumes = [dict(r) for r in c.fetchall()]
    conn.close()

    series["volumes"] = volumes
    series["tracked_volume_count"] = len(volumes)
    series["estimated_series_ltv"] = round(sum(v.get("price", 0.0) for v in volumes), 2)
    return series

def get_series_for_asin(asin: str) -> dict:
    if not asin:
        return None
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT series_slug FROM series_volumes WHERE asin = ?", (asin.strip().upper(),))
    row = c.fetchone()
    conn.close()
    if row:
        return get_series_with_volumes(row["series_slug"])
    return None

def list_all_tracked_series(limit: int = 50) -> list:
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("""
        SELECT sc.*, COUNT(sv.id) as volumes_recorded
        FROM series_catalog sc
        LEFT JOIN series_volumes sv ON sc.series_slug = sv.series_slug
        GROUP BY sc.id
        ORDER BY sc.last_checked_at DESC
        LIMIT ?
    """, (limit,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows
