"""
Datenbank-Layer mit SQLite für die Bestseller-Historie.
Ermöglicht das Speichern von Scans und den Vergleich von Verkaufsrängen über Zeit.
"""
import sqlite3
import datetime
import json
from config import DB_PATH

def get_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    """Erstellt die Tabellen, falls sie noch nicht existieren."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Tabelle für die einzelnen Scan-Läufe
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_key TEXT NOT NULL,
        category_name TEXT NOT NULL,
        scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        item_count INTEGER DEFAULT 0
    )
    """)
    
    # Tabelle für die einzelnen Bestseller-Einträge
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        scan_id INTEGER NOT NULL,
        category_key TEXT NOT NULL,
        rank INTEGER NOT NULL,
        title TEXT NOT NULL,
        author TEXT,
        format TEXT,
        price REAL,
        rating REAL,
        reviews_count INTEGER,
        image_url TEXT,
        url TEXT,
        asin TEXT,
        scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (scan_id) REFERENCES scans(id) ON DELETE CASCADE
    )
    """)
    
    # Indizes für schnelle Abfragen
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_scan_id ON items(scan_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_asin ON items(asin)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_cat_rank ON items(category_key, rank)")
    
    # Tabelle für das permanente Comic-Ideen & Blueprint Archiv
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS blueprints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_key TEXT NOT NULL,
        title TEXT NOT NULL,
        badge TEXT,
        premise TEXT NOT NULL,
        format TEXT NOT NULL,
        price TEXT NOT NULL,
        est_royalty TEXT,
        target_velocity TEXT,
        strategy TEXT,
        is_favorite INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_blueprints_title ON blueprints(title)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_blueprints_fav ON blueprints(is_favorite)")

    # Tabelle für persönliche Veröffentlichungen ("My Books / ASIN Portfolio")
    cursor.execute("""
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
        category_key TEXT,
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_my_books_asin ON my_books(asin)")

    # Tabelle für gespeicherte ASIN Forensic Snapshots ("Forensic Snapshots")
    cursor.execute("""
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
        full_report_json TEXT NOT NULL,
        notes TEXT DEFAULT '',
        is_model INTEGER DEFAULT 0,
        is_cold_storage INTEGER DEFAULT 0,
        snapshot_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_asin ON forensic_snapshots(asin)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_snapshots_time ON forensic_snapshots(snapshot_at)")
    
    # Abwärtskompatible Migration für bestehende Datenbanken
    try:
        cursor.execute("ALTER TABLE forensic_snapshots ADD COLUMN is_model INTEGER DEFAULT 0")
    except Exception:
        pass
    try:
        cursor.execute("ALTER TABLE forensic_snapshots ADD COLUMN is_cold_storage INTEGER DEFAULT 0")
    except Exception:
        pass

    # Tabelle für Book Hypotheses & Model Synthesis
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS book_hypotheses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        my_book_asin TEXT DEFAULT '',
        title TEXT NOT NULL,
        linked_snapshot_ids TEXT DEFAULT '[]',
        attributions TEXT DEFAULT '{}',
        unique_twist TEXT DEFAULT '',
        hypothesis_text TEXT DEFAULT '',
        status TEXT DEFAULT 'active',
        retrospective_notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_hypo_status ON book_hypotheses(status)")

    # Tabelle für favorisierte Creators (Author & Artist Intelligence Dossier)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS favorite_creators (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        primary_role TEXT DEFAULT 'Creator',
        publisher TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_creators_name ON favorite_creators(name)")

    # Tabelle für favorisierte Publisher (Publisher Dossier)
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS favorite_publishers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT UNIQUE NOT NULL,
        category TEXT DEFAULT 'Comic',
        tier TEXT DEFAULT 'Major',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_fav_publishers_name ON favorite_publishers(name)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_hypo_asin ON book_hypotheses(my_book_asin)")
    
    conn.commit()
    conn.close()

def save_scan(category_key: str, category_name: str, items: list) -> int:
    """Speichert einen neuen Scan und alle dazugehörigen Items."""
    conn = get_connection()
    cursor = conn.cursor()
    
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute(
        "INSERT INTO scans (category_key, category_name, scanned_at, item_count) VALUES (?, ?, ?, ?)",
        (category_key, category_name, now, len(items))
    )
    scan_id = cursor.lastrowid
    
    for item in items:
        cursor.execute("""
        INSERT INTO items (
            scan_id, category_key, rank, title, author, format,
            price, rating, reviews_count, image_url, url, asin, scanned_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            scan_id,
            category_key,
            item.get("rank"),
            item.get("title", ""),
            item.get("author", ""),
            item.get("format", ""),
            item.get("price"),
            item.get("rating"),
            item.get("reviews_count"),
            item.get("image_url", ""),
            item.get("url", ""),
            item.get("asin", ""),
            now
        ))
    
    conn.commit()
    conn.close()
    return scan_id

def get_latest_scan_items(category_key: str):
    """Gibt die Items des neuesten Scans für eine Kategorie zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    
    # Finde die letzte Scan-ID für diese Kategorie
    cursor.execute(
        "SELECT id, scanned_at FROM scans WHERE category_key = ? ORDER BY id DESC LIMIT 1",
        (category_key,)
    )
    scan = cursor.fetchone()
    if not scan:
        conn.close()
        return None, []
    
    scan_id = scan["id"]
    scanned_at = scan["scanned_at"]
    
    cursor.execute(
        "SELECT * FROM items WHERE scan_id = ? ORDER BY rank ASC",
        (scan_id,)
    )
    items = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return scanned_at, items

def get_previous_scan_items(category_key: str):
    """Gibt die Items des zweitneuesten Scans zurück, um Ränge zu vergleichen."""
    conn = get_connection()
    cursor = conn.cursor()
    
    cursor.execute(
        "SELECT id, scanned_at FROM scans WHERE category_key = ? ORDER BY id DESC LIMIT 2",
        (category_key,)
    )
    scans = cursor.fetchall()
    if len(scans) < 2:
        conn.close()
        return None, {}
    
    prev_scan_id = scans[1]["id"]
    cursor.execute("SELECT asin, title, rank FROM items WHERE scan_id = ?", (prev_scan_id,))
    prev_dict = {}
    for row in cursor.fetchall():
        key = row["asin"] if row["asin"] else row["title"]
        prev_dict[key] = row["rank"]
    
    conn.close()
    return scans[1]["scanned_at"], prev_dict

def get_all_scans():
    """Gibt alle bisher durchgeführten Scans als Übersicht zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scans ORDER BY id DESC")
    scans = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return scans

def archive_blueprints(category_key: str, blueprints: list) -> int:
    """
    Speichert neue Blueprints im permanenten Archiv oder aktualisiert 'last_seen_at'.
    Verhindert Duplikate über den eindeutigen Titel-Index.
    """
    if not blueprints:
        return 0
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    saved_count = 0

    for bp in blueprints:
        cursor.execute("""
        INSERT INTO blueprints (
            category_key, title, badge, premise, format, price,
            est_royalty, target_velocity, strategy, created_at, last_seen_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(title) DO UPDATE SET
            last_seen_at = excluded.last_seen_at,
            price = excluded.price,
            est_royalty = excluded.est_royalty,
            target_velocity = excluded.target_velocity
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
            now,
            now
        ))
        saved_count += 1

    conn.commit()
    conn.close()
    return saved_count

def get_archived_blueprints(category_key: str = None, favorites_only: bool = False, search: str = None) -> list:
    """
    Gibt archivierte Blueprints zurück, sortiert nach Favoriten und Aktualität.
    """
    conn = get_connection()
    cursor = conn.cursor()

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

    cursor.execute(query, params)
    blueprints = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return blueprints

def toggle_blueprint_favorite(blueprint_id: int) -> bool:
    """Toggelt den Favoriten-Status (0 / 1) eines Blueprints."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_favorite FROM blueprints WHERE id = ?", (blueprint_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return False
    
    new_fav = 1 if row["is_favorite"] == 0 else 0
    cursor.execute("UPDATE blueprints SET is_favorite = ? WHERE id = ?", (new_fav, blueprint_id))
    conn.commit()
    conn.close()
    return bool(new_fav)

# ==========================================
# My Books Portfolio Functions
# ==========================================

def add_or_update_my_book(book_data: dict) -> dict:
    """Fügt ein Buch zu den persönlichen Veröffentlichungen hinzu oder aktualisiert es."""
    conn = get_connection()
    cursor = conn.cursor()
    asin = book_data.get("asin", "").strip().upper()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    cursor.execute("SELECT id, notes FROM my_books WHERE asin = ?", (asin,))
    existing = cursor.fetchone()

    if existing:
        # Notes beibehalten falls nicht explizit überschrieben
        notes = book_data.get("notes") if "notes" in book_data else existing["notes"]
        cursor.execute("""
            UPDATE my_books SET
                title = ?,
                author = ?,
                format = ?,
                price = ?,
                rating = ?,
                reviews_count = ?,
                image_url = ?,
                url = ?,
                bsr_rank = ?,
                category_key = ?,
                notes = ?,
                updated_at = ?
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
        cursor.execute("""
            INSERT INTO my_books (
                asin, title, author, format, price, rating, reviews_count,
                image_url, url, bsr_rank, category_key, notes, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            asin,
            book_data.get("title", "Unbekannter Titel"),
            book_data.get("author", "Self-Published"),
            book_data.get("format", "Taschenbuch"),
            book_data.get("price", 0.0),
            book_data.get("rating", 0.0),
            book_data.get("reviews_count", 0),
            book_data.get("image_url", ""),
            book_data.get("url", f"https://www.amazon.de/dp/{asin}"),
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
    """Gibt alle Bücher des Users zurück, geordnet nach Aktualisierungsdatum."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM my_books ORDER BY updated_at DESC")
    books = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return books

def get_my_book_by_asin(asin: str) -> dict:
    """Gibt ein spezifisches Buch anhand der ASIN zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def delete_my_book(asin: str) -> bool:
    """Entfernt ein Buch aus der persönlichen Liste."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def update_my_book_notes(asin: str, notes: str) -> bool:
    """Aktualisiert persönliche Gedanken, Findings und Notizen zu einem Buch."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    cursor.execute("""
        UPDATE my_books 
        SET notes = ?, updated_at = ? 
        WHERE asin = ?
    """, (notes, now, asin.strip().upper()))
    updated = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return updated

# ==========================================
# Forensic Snapshots (ASIN Lab Starred Archive)
# ==========================================

def save_forensic_snapshot(data: dict) -> dict:
    """
    Speichert eine permanente Momentaufnahme eines ASIN Reverse-Engineering Reports.
    Friert Metriken (Rang, Preis, Reviews, KDP-Margen, Schwachstellen) zum aktuellen Zeitpunkt ein.
    """
    conn = get_connection()
    cursor = conn.cursor()
    asin = data.get("asin", "").strip().upper()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    report_payload = data.get("full_report") or data
    if isinstance(report_payload, dict):
        report_str = json.dumps(report_payload, ensure_ascii=False)
    else:
        report_str = str(report_payload)

    cursor.execute("""
        INSERT INTO forensic_snapshots (
            asin, title, author, format, price, bsr_rank, rating,
            reviews_count, image_url, url, full_report_json, notes, snapshot_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        asin,
        data.get("title") or "Unbekannter Bestseller",
        data.get("author") or "Unbekannter Autor",
        data.get("format") or "Taschenbuch",
        data.get("price") or 0.0,
        data.get("bsr_rank") or data.get("rank") or 0,
        data.get("rating") or 0.0,
        data.get("reviews_count") or 0,
        data.get("image_url") or "",
        data.get("url") or f"https://www.amazon.de/dp/{asin}",
        report_str,
        data.get("notes") or "",
        now
    ))
    new_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return get_forensic_snapshot_by_id(new_id)

def get_forensic_snapshots(asin: str = None, search: str = None, model_only: bool = False, cold_storage: bool = False, include_all: bool = False) -> list:
    """Gibt alle gespeicherten Snapshots zurück, geordnet nach Snapshot-Zeitstempel (neueste zuerst)."""
    conn = get_connection()
    cursor = conn.cursor()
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
    cursor.execute(query, params)
    snapshots = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return snapshots

def get_snapshots_counts() -> dict:
    """Liefert aggregierte Statistiken für Active und Cold Storage Snapshots."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE (is_cold_storage = 0 OR is_cold_storage IS NULL)")
    active_cnt = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE is_cold_storage = 1")
    cold_cnt = cursor.fetchone()[0]
    cursor.execute("SELECT COUNT(*) FROM forensic_snapshots WHERE is_model = 1")
    model_cnt = cursor.fetchone()[0]
    conn.close()
    return {
        "active": active_cnt,
        "cold_storage": cold_cnt,
        "models": model_cnt,
        "total": active_cnt + cold_cnt
    }

def toggle_snapshot_cold_storage(snapshot_id: int) -> bool:
    """Verschiebt einen Snapshot in / aus dem Cold Storage (0 / 1)."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_cold_storage FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return False
    current_val = row["is_cold_storage"] if "is_cold_storage" in row.keys() and row["is_cold_storage"] is not None else 0
    new_val = 1 if not current_val else 0
    cursor.execute("UPDATE forensic_snapshots SET is_cold_storage = ? WHERE id = ?", (new_val, snapshot_id))
    conn.commit()
    conn.close()
    return bool(new_val)

def get_forensic_snapshot_by_id(snapshot_id: int) -> dict:
    """Gibt einen einzelnen Snapshot inklusive vollständigem Analyse-JSON zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = cursor.fetchone()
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
    """Toggelt das is_model Flag auf einem Forensic Snapshot (0 / 1)."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT is_model FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        return False
    new_val = 1 if not row["is_model"] else 0
    cursor.execute("UPDATE forensic_snapshots SET is_model = ? WHERE id = ?", (new_val, snapshot_id))
    conn.commit()
    conn.close()
    return bool(new_val)

def delete_forensic_snapshot(snapshot_id: int) -> bool:
    """Löscht einen Snapshot aus dem Archiv."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM forensic_snapshots WHERE id = ?", (snapshot_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

def update_snapshot_notes(snapshot_id: int, notes: str) -> bool:
    """Aktualisiert persönliche Notizen/Findings zu einer Momentaufnahme."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("UPDATE forensic_snapshots SET notes = ? WHERE id = ?", (notes, snapshot_id))
    updated = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return updated

def get_forensic_snapshots_for_export(snapshot_ids: list = None) -> list:
    """Holt Snapshots inklusive deserialisiertem full_report für JSON-Export."""
    conn = get_connection()
    cursor = conn.cursor()
    if snapshot_ids:
        placeholders = ",".join(["?"] * len(snapshot_ids))
        cursor.execute(f"SELECT * FROM forensic_snapshots WHERE id IN ({placeholders}) ORDER BY snapshot_at DESC", snapshot_ids)
    else:
        cursor.execute("SELECT * FROM forensic_snapshots ORDER BY snapshot_at DESC")
    rows = cursor.fetchall()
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
    """Importiert Snapshots direkt in Active Intel (is_cold_storage = 0)."""
    conn = get_connection()
    cursor = conn.cursor()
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

            cursor.execute("""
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

# ==========================================
# Book Hypotheses & Model Synthesis API
# ==========================================

def save_book_hypothesis(data: dict) -> dict:
    """Speichert eine neue Buch-Hypothese mit verlinkten Modell-Snapshots."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    linked_ids = data.get("linked_snapshot_ids", [])
    if isinstance(linked_ids, list):
        linked_str = json.dumps(linked_ids)
    else:
        linked_str = str(linked_ids or "[]")

    attrs = data.get("attributions", {})
    if isinstance(attrs, dict) or isinstance(attrs, list):
        attrs_str = json.dumps(attrs, ensure_ascii=False)
    else:
        attrs_str = str(attrs or "{}")

    cursor.execute("""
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
    new_id = cursor.lastrowid
    conn.commit()
    conn.close()
    return get_book_hypothesis_by_id(new_id)

def get_book_hypotheses(status: str = None, my_book_asin: str = None) -> list:
    """Gibt alle Hypothesen zurück, optional gefiltert nach Status oder ASIN."""
    conn = get_connection()
    cursor = conn.cursor()
    query = "SELECT * FROM book_hypotheses WHERE 1=1"
    params = []

    if status and status != "ALL":
        query += " AND status = ?"
        params.append(status)
    if my_book_asin:
        query += " AND my_book_asin = ?"
        params.append(my_book_asin.strip().upper())

    query += " ORDER BY updated_at DESC"
    cursor.execute(query, params)
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()

    results = []
    for r in rows:
        try:
            r["linked_snapshot_ids"] = json.loads(r.get("linked_snapshot_ids") or "[]")
        except Exception:
            r["linked_snapshot_ids"] = []
        try:
            r["attributions"] = json.loads(r.get("attributions") or "{}")
        except Exception:
            r["attributions"] = {}
        
        # Snapshot-Metadaten für Vorschau anreichern
        if r["linked_snapshot_ids"]:
            r["models_preview"] = get_models_preview(r["linked_snapshot_ids"])
        else:
            r["models_preview"] = []
        results.append(r)

    return results

def get_models_preview(snapshot_ids: list) -> list:
    """Hilfsfunktion: Ruft Snapshot-Basisdaten für die Anzeige in Hypothesen ab."""
    if not snapshot_ids:
        return []
    conn = get_connection()
    cursor = conn.cursor()
    placeholders = ",".join("?" for _ in snapshot_ids)
    cursor.execute(f"""
        SELECT id, asin, title, author, format, price, bsr_rank, image_url
        FROM forensic_snapshots WHERE id IN ({placeholders})
    """, snapshot_ids)
    models = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return models

def get_book_hypothesis_by_id(hypothesis_id: int) -> dict:
    """Gibt eine einzelne Hypothese mit allen verknüpften Modelldetails zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM book_hypotheses WHERE id = ?", (hypothesis_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        return None
    res = dict(row)
    try:
        res["linked_snapshot_ids"] = json.loads(res.get("linked_snapshot_ids") or "[]")
    except Exception:
        res["linked_snapshot_ids"] = []
    try:
        res["attributions"] = json.loads(res.get("attributions") or "{}")
    except Exception:
        res["attributions"] = {}

    res["models_preview"] = get_models_preview(res["linked_snapshot_ids"])
    return res

def update_book_hypothesis(hypothesis_id: int, data: dict) -> dict:
    """Aktualisiert eine bestehende Hypothese (Status, Notizen, Traits, etc.)."""
    conn = get_connection()
    cursor = conn.cursor()
    now = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    existing = get_book_hypothesis_by_id(hypothesis_id)
    if not existing:
        conn.close()
        return None

    title = data.get("title", existing["title"])
    my_book_asin = data.get("my_book_asin", existing["my_book_asin"])
    unique_twist = data.get("unique_twist", existing["unique_twist"])
    hypothesis_text = data.get("hypothesis_text", existing["hypothesis_text"])
    status = data.get("status", existing["status"])
    retrospective_notes = data.get("retrospective_notes", existing["retrospective_notes"])

    linked_ids = data.get("linked_snapshot_ids", existing["linked_snapshot_ids"])
    linked_str = json.dumps(linked_ids) if isinstance(linked_ids, list) else str(linked_ids)

    attrs = data.get("attributions", existing["attributions"])
    attrs_str = json.dumps(attrs, ensure_ascii=False) if isinstance(attrs, dict) or isinstance(attrs, list) else str(attrs)

    cursor.execute("""
        UPDATE book_hypotheses SET
            my_book_asin = ?, title = ?, linked_snapshot_ids = ?,
            attributions = ?, unique_twist = ?, hypothesis_text = ?,
            status = ?, retrospective_notes = ?, updated_at = ?
        WHERE id = ?
    """, (
        my_book_asin, title, linked_str, attrs_str,
        unique_twist, hypothesis_text, status,
        retrospective_notes, now, hypothesis_id
    ))
    conn.commit()
    conn.close()
    return get_book_hypothesis_by_id(hypothesis_id)

def delete_book_hypothesis(hypothesis_id: int) -> bool:
    """Entfernt eine Hypothese aus dem Archiv."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM book_hypotheses WHERE id = ?", (hypothesis_id,))
    deleted = cursor.rowcount > 0
    conn.commit()
    conn.close()
    return deleted

# ==========================================
# Favorite Creators Management
# ==========================================

def get_favorite_creators() -> list:
    """Gibt alle mit Stern markierten (favorisierten) Creators zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM favorite_creators ORDER BY name ASC")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def is_creator_favorite(name: str) -> bool:
    """Prüft, ob ein Creator bereits favorisiert ist."""
    conn = get_connection()
    cursor = conn.cursor()
    clean_name = name.strip()
    cursor.execute("SELECT id FROM favorite_creators WHERE LOWER(name) = LOWER(?)", (clean_name,))
    row = cursor.fetchone()
    conn.close()
    return bool(row)

def toggle_favorite_creator(name: str, primary_role: str = "Creator", publisher: str = "") -> dict:
    """
    Toggelt den Favoriten-Status (Star) eines Creators.
    Gibt {'name': name, 'is_starred': bool} zurück.
    """
    conn = get_connection()
    cursor = conn.cursor()
    clean_name = name.strip()
    cursor.execute("SELECT id FROM favorite_creators WHERE LOWER(name) = LOWER(?)", (clean_name,))
    existing = cursor.fetchone()

    if existing:
        cursor.execute("DELETE FROM favorite_creators WHERE id = ?", (existing["id"],))
        is_starred = False
    else:
        cursor.execute("""
            INSERT INTO favorite_creators (name, primary_role, publisher)
            VALUES (?, ?, ?)
        """, (clean_name, primary_role or "Creator", publisher or ""))
        is_starred = True

    conn.commit()
    conn.close()
    return {"name": clean_name, "is_starred": is_starred}

def get_favorite_publishers():
    """Gibt alle favorisierten Publisher zurück."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id, name, category, tier, created_at FROM favorite_publishers ORDER BY name ASC")
    rows = [dict(r) for r in cursor.fetchall()]
    conn.close()
    return rows

def is_publisher_favorite(name: str) -> bool:
    """Prüft, ob ein Publisher favorisiert ist."""
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM favorite_publishers WHERE LOWER(name) = LOWER(?)", (name.strip(),))
    row = cursor.fetchone()
    conn.close()
    return bool(row)

def toggle_favorite_publisher(name: str, category: str = "Comic", tier: str = "Major") -> dict:
    """Toggelt den Favoriten-Status eines Publishers."""
    conn = get_connection()
    cursor = conn.cursor()
    clean_name = name.strip()
    cursor.execute("SELECT id FROM favorite_publishers WHERE LOWER(name) = LOWER(?)", (clean_name,))
    existing = cursor.fetchone()
    if existing:
        cursor.execute("DELETE FROM favorite_publishers WHERE id = ?", (existing["id"],))
        is_starred = False
    else:
        cursor.execute("INSERT INTO favorite_publishers (name, category, tier) VALUES (?, ?, ?)", (clean_name, category or "Comic", tier or "Major"))
        is_starred = True
    conn.commit()
    conn.close()
    return {"name": clean_name, "is_starred": is_starred}
