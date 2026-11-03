"""
Comic Radar OS - Live Telemetry Database Engine (db_telemetry.py)
Manages transient scrape caches, category scans, and product items in live_telemetry.db.
Safe to delete / flush at any time without impacting user workspace or knowledge base.
"""
import sqlite3
import datetime
import os
from core.config import TELEMETRY_DB_PATH, DATA_DIR

def get_telemetry_connection():
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(TELEMETRY_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_telemetry_db():
    """Initialisiert Tabellen und Indizes für Scans und ge-crawlete Items."""
    conn = get_telemetry_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS scans (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        category_key TEXT NOT NULL,
        category_name TEXT NOT NULL,
        scanned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        item_count INTEGER DEFAULT 0
    )
    """)
    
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
    
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_scan_id ON items(scan_id)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_asin ON items(asin)")
    cursor.execute("CREATE INDEX IF NOT EXISTS idx_items_cat_rank ON items(category_key, rank)")
    conn.commit()
    conn.close()

def save_scan(category_key: str, category_name: str, items: list) -> int:
    """Speichert einen neuen Scan und alle dazugehörigen Items."""
    conn = get_telemetry_connection()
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
    conn = get_telemetry_connection()
    cursor = conn.cursor()
    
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
    conn = get_telemetry_connection()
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
    conn = get_telemetry_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM scans ORDER BY id DESC")
    scans = [dict(row) for row in cursor.fetchall()]
    conn.close()
    return scans

def get_item_by_asin(asin: str):
    """Holt das zuletzt gesehene Item für eine gegebene ASIN aus der Telemetrie."""
    conn = get_telemetry_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM items WHERE asin = ? ORDER BY id DESC LIMIT 1", (asin,))
    row = cursor.fetchone()
    conn.close()
    return dict(row) if row else None

def find_creator_items(author_name: str, limit: int = 50) -> list:
    """
    Searches items across all categories and historical scans matching an author/creator.
    Returns distinct titles with their best recorded rank, category, and metadata.
    """
    if not author_name or len(author_name.strip()) < 2:
        return []
    
    clean_name = author_name.strip().lower()
    conn = get_telemetry_connection()
    cursor = conn.cursor()
    
    cursor.execute("""
        SELECT title, asin, author, price, rating, reviews_count, rank, image_url, format, scan_id
        FROM items
        WHERE LOWER(author) LIKE ? OR LOWER(title) LIKE ?
        ORDER BY rank ASC
        LIMIT ?
    """, (f"%{clean_name}%", f"%{clean_name}%", limit))
    
    rows = cursor.fetchall()
    conn.close()
    
    seen_titles = set()
    unique_items = []
    for r in rows:
        d = dict(r)
        t = d.get("title")
        if t and t not in seen_titles:
            seen_titles.add(t)
            unique_items.append(d)
    return unique_items
