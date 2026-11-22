"""
Comic Radar OS - Blueprint Storage Engine (db/db_blueprints.py)
Manages Idea Vault counter-engineered concept blueprints in workspace.db.
Extracted to maintain strict file headroom and modular domain separation.
All text strictly in English.
"""
import datetime
import sqlite3
from core.config import WORKSPACE_DB_PATH


def get_workspace_connection():
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def archive_blueprints(category_key: str, blueprints: list) -> int:
    """
    Persists newly generated idea vault blueprints into the permanent database.
    """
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
            badge = excluded.badge,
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


def get_archived_blueprints(category_key: str = None, favorites_only: bool = False, search: str = None, tag: str = None) -> list:
    """
    Retrieves archived blueprints filtered by category, search query, favorite status, or taxonomy tag.
    """
    conn = get_workspace_connection()
    c = conn.cursor()
    query = "SELECT * FROM blueprints WHERE 1=1"
    params = []

    if category_key and category_key != "ALL":
        query += " AND category_key = ?"
        params.append(category_key)

    if favorites_only:
        query += " AND is_favorite = 1"

    if tag and tag != "ALL":
        query += " AND (notes LIKE ? OR badge LIKE ?)"
        t = f"%{tag}%"
        params.extend([t, t])

    if search:
        query += " AND (title LIKE ? OR premise LIKE ? OR format LIKE ? OR notes LIKE ? OR badge LIKE ?)"
        s = f"%{search}%"
        params.extend([s, s, s, s, s])

    query += " ORDER BY is_favorite DESC, last_seen_at DESC, id DESC"
    c.execute(query, params)
    blueprints = [dict(row) for row in c.fetchall()]
    conn.close()
    return blueprints


def toggle_blueprint_favorite(blueprint_id: int) -> bool:
    """
    Toggles starred favorite state for an archived blueprint.
    """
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
