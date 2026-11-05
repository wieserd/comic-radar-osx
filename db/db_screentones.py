"""
Comic Radar OS - Creative Assets Dedicated Database Subsystem
db/db_screentones.py

Manages persistent storage inside data/assets.db for:
1. User-customized Python screentones and compound SFX presets with tags
2. User-uploaded custom SVG screentone codes with sanitization and tags
3. User-uploaded vector manga backgrounds with 16:9 previews and tags
4. Universal tag index & taxonomy aggregation
"""

import os
import sqlite3
import json
import uuid
import base64
import zlib
from typing import List, Dict, Any, Optional

ASSETS_DB_PATH = os.path.join(
    os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
    "data",
    "assets.db"
)


def _compress_svg(svg_content: Any) -> bytes:
    """Compresses SVG string using zlib (level 6) to keep assets.db ultra-lightweight."""
    if isinstance(svg_content, bytes):
        return svg_content
    svg_str = str(svg_content or "")
    if not svg_str:
        return b""
    return zlib.compress(svg_str.encode("utf-8"), level=6)


def _decompress_svg(data: Any) -> str:
    """Decompresses zlib bytes or returns string directly if legacy uncompressed."""
    if isinstance(data, (bytes, bytearray)):
        try:
            return zlib.decompress(data).decode("utf-8")
        except Exception:
            return data.decode("utf-8", errors="replace")
    return str(data or "")


def get_assets_connection() -> sqlite3.Connection:
    """Returns a connection to the dedicated creative assets database (data/assets.db)."""
    os.makedirs(os.path.dirname(ASSETS_DB_PATH), exist_ok=True)
    conn = sqlite3.connect(ASSETS_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_screentones_tables(conn: Optional[sqlite3.Connection] = None) -> None:
    """Initializes tables in data/assets.db for screentones, SVGs, and manga backgrounds."""
    should_close = False
    if conn is None:
        conn = get_assets_connection()
        should_close = True

    c = conn.cursor()

    # 1. Custom Python Screentone & SFX Presets
    c.execute("""
    CREATE TABLE IF NOT EXISTS custom_screentone_presets (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        category TEXT NOT NULL,
        pattern_id TEXT NOT NULL,
        density REAL,
        frequency INTEGER,
        mode TEXT DEFAULT 'RGBA',
        compound_config_json TEXT,
        tags TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        preview_data_uri TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_custom_presets_cat ON custom_screentone_presets(category)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_custom_presets_pat ON custom_screentone_presets(pattern_id)")

    # 2. User Uploaded Custom SVG Codes
    c.execute("""
    CREATE TABLE IF NOT EXISTS user_uploaded_svgs (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        svg_content TEXT NOT NULL,
        category TEXT DEFAULT 'Custom SVG',
        tags TEXT DEFAULT '',
        author TEXT DEFAULT 'User',
        notes TEXT DEFAULT '',
        preview_data_uri TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_uploaded_svgs_title ON user_uploaded_svgs(title)")

    # 3. User Uploaded Manga Backgrounds
    c.execute("""
    CREATE TABLE IF NOT EXISTS user_uploaded_backgrounds (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        svg_content TEXT NOT NULL,
        category TEXT DEFAULT 'Urban',
        tags TEXT DEFAULT '',
        author TEXT DEFAULT 'Studio',
        notes TEXT DEFAULT '',
        preview_data_uri TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_uploaded_bgs_title ON user_uploaded_backgrounds(title)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_uploaded_bgs_cat ON user_uploaded_backgrounds(category)")

    # Seed starter backgrounds if table is empty
    c.execute("SELECT COUNT(*) FROM user_uploaded_backgrounds")
    if c.fetchone()[0] == 0:
        starter_bgs = [
            {
                "id": "bg_cyber_skyline",
                "title": "Cyber City Skyline Silhouette",
                "category": "Urban",
                "tags": "city, cyberpunk, skyline, night, urban, background",
                "author": "Manga Studio",
                "notes": "Dramatic high-rise skyscrapers with lighted windows for night rooftop scenes.",
                "svg_content": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%"><rect width="800" height="450" fill="#080c18"/><path d="M0 450 L0 300 L60 300 L60 220 L120 220 L120 330 L180 330 L180 180 L230 180 L230 150 L250 150 L250 180 L270 180 L270 340 L340 340 L340 240 L400 240 L400 310 L470 310 L470 160 L510 120 L530 120 L530 310 L580 310 L580 200 L640 200 L640 330 L700 330 L700 250 L760 250 L760 320 L800 320 L800 450 Z" fill="#000"/><rect x="195" y="200" width="8" height="12" fill="#fff" opacity="0.8"/><rect x="210" y="200" width="8" height="12" fill="#fff" opacity="0.8"/><rect x="195" y="230" width="8" height="12" fill="#fff" opacity="0.8"/><rect x="210" y="230" width="8" height="12" fill="#fff" opacity="0.8"/><rect x="485" y="180" width="8" height="15" fill="#fff" opacity="0.8"/><rect x="500" y="180" width="8" height="15" fill="#fff" opacity="0.8"/><circle cx="680" cy="90" r="45" fill="#fff" opacity="0.85"/></svg>'
            },
            {
                "id": "bg_action_horizon",
                "title": "Speed Action Horizon & Sky",
                "category": "Sky/Cosmic",
                "tags": "speed, action, horizon, sky, shonen, background",
                "author": "Manga Studio",
                "notes": "Low-angle dynamic speedlines sweeping towards a dramatic ground horizon.",
                "svg_content": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%"><rect width="800" height="450" fill="#ffffff"/><polygon points="400,260 0,0 20,0" fill="#000"/><polygon points="400,260 120,0 150,0" fill="#000"/><polygon points="400,260 280,0 310,0" fill="#000"/><polygon points="400,260 490,0 520,0" fill="#000"/><polygon points="400,260 650,0 680,0" fill="#000"/><polygon points="400,260 780,0 800,0" fill="#000"/><polygon points="400,260 800,90 800,110" fill="#000"/><polygon points="400,260 800,190 800,210" fill="#000"/><polygon points="400,260 0,90 0,110" fill="#000"/><polygon points="400,260 0,190 0,210" fill="#000"/><rect x="0" y="260" width="800" height="190" fill="#000"/><line x1="0" y1="260" x2="800" y2="260" stroke="#fff" stroke-width="3"/></svg>'
            },
            {
                "id": "bg_celestial_moon",
                "title": "Celestial Crescent Moon & Dark Void",
                "category": "Sky/Cosmic",
                "tags": "moon, night, celestial, fantasy, shojo, background",
                "author": "Manga Studio",
                "notes": "Large detailed crescent moon with night mist for fantasy and romance climaxes.",
                "svg_content": '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="100%" height="100%"><rect width="800" height="450" fill="#05070e"/><path d="M 400 70 A 130 130 0 1 0 530 200 A 105 105 0 1 1 400 70 Z" fill="#ffffff"/><circle cx="150" cy="110" r="2" fill="#fff"/><circle cx="220" cy="60" r="3" fill="#fff"/><circle cx="280" cy="140" r="1.5" fill="#fff"/><circle cx="620" cy="80" r="2" fill="#fff"/><circle cx="680" cy="150" r="3" fill="#fff"/><circle cx="730" cy="70" r="1.5" fill="#fff"/><path d="M0 450 Q 200 410 400 430 T 800 410 L 800 450 Z" fill="#000"/></svg>'
            }
        ]
        for item in starter_bgs:
            preview_url = f"/api/creative-assets/backgrounds/{item['id']}/preview.svg"
            c.execute("""
            INSERT INTO user_uploaded_backgrounds (
                id, title, svg_content, category, tags, author, notes, preview_data_uri, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
            """, (
                item["id"],
                item["title"],
                _compress_svg(item["svg_content"]),
                item["category"],
                item["tags"],
                item["author"],
                item["notes"],
                preview_url
            ))

    conn.commit()
    if should_close:
        conn.close()


def _ensure_connection(conn: Optional[sqlite3.Connection] = None):
    """Internal helper to get connection and should_close flag."""
    if conn is None:
        return get_assets_connection(), True
    return conn, False


# --- 1. PYTHON SCREENTONE & SFX PRESETS ---

def save_screentone_preset(conn: Optional[sqlite3.Connection] = None, data: Dict[str, Any] = None) -> str:
    """Inserts or updates a user-saved Python screentone or SFX preset."""
    if data is None and isinstance(conn, dict):
        data = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    preset_id = data.get("id") or f"preset_{uuid.uuid4().hex[:10]}"
    compound_json = data.get("compound_config_json")
    if isinstance(compound_json, dict):
        compound_json = json.dumps(compound_json)

    tags_raw = data.get("tags") or ""
    if isinstance(tags_raw, list):
        tags = ",".join([t.strip().lower() for t in tags_raw if t.strip()])
    else:
        tags = ",".join([t.strip().lower() for t in tags_raw.split(",") if t.strip()])

    c.execute("""
    INSERT INTO custom_screentone_presets (
        id, name, category, pattern_id, density, frequency, mode,
        compound_config_json, tags, notes, preview_data_uri, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
        name=excluded.name,
        category=excluded.category,
        pattern_id=excluded.pattern_id,
        density=excluded.density,
        frequency=excluded.frequency,
        mode=excluded.mode,
        compound_config_json=excluded.compound_config_json,
        tags=excluded.tags,
        notes=excluded.notes,
        preview_data_uri=excluded.preview_data_uri,
        updated_at=CURRENT_TIMESTAMP
    """, (
        preset_id,
        data.get("name", "Untitled Screentone"),
        data.get("category", "basic_tone"),
        data.get("pattern_id", "dot_screen_45"),
        data.get("density", 0.30),
        data.get("frequency", 24),
        data.get("mode", "RGBA"),
        compound_json,
        tags,
        data.get("notes", ""),
        data.get("preview_data_uri", "")
    ))
    connection.commit()
    if should_close:
        connection.close()
    return preset_id


def get_screentone_presets(
    conn: Optional[sqlite3.Connection] = None,
    tag: Optional[str] = None,
    category: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Retrieves all custom screentone presets, optionally filtered by tag or category."""
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    query = "SELECT * FROM custom_screentone_presets WHERE 1=1"
    params = []

    if category and category != "all":
        query += " AND category = ?"
        params.append(category)

    if tag and tag.strip():
        clean_tag = tag.strip().lower()
        query += " AND (tags LIKE ? OR tags = ?)"
        params.extend([f"%{clean_tag}%", clean_tag])

    query += " ORDER BY updated_at DESC"
    c.execute(query, tuple(params))
    rows = c.fetchall()

    presets = []
    for r in rows:
        item = dict(r)
        if item.get("compound_config_json"):
            try:
                item["compound_config"] = json.loads(item["compound_config_json"])
            except Exception:
                item["compound_config"] = None
        else:
            item["compound_config"] = None
        item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
        presets.append(item)

    if should_close:
        connection.close()
    return presets


def get_screentone_preset_by_id(conn: Optional[sqlite3.Connection] = None, preset_id: str = "") -> Optional[Dict[str, Any]]:
    """Fetches a single preset by ID."""
    if isinstance(conn, str) and not preset_id:
        preset_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("SELECT * FROM custom_screentone_presets WHERE id = ?", (preset_id,))
    row = c.fetchone()
    if not row:
        if should_close:
            connection.close()
        return None
    item = dict(row)
    if item.get("compound_config_json"):
        try:
            item["compound_config"] = json.loads(item["compound_config_json"])
        except Exception:
            item["compound_config"] = None
    item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
    if should_close:
        connection.close()
    return item


def update_screentone_preset_tags(conn: Optional[sqlite3.Connection] = None, preset_id: str = "", tags: str = "") -> bool:
    """Updates the tags on a saved preset."""
    if isinstance(conn, str) and not tags:
        tags = preset_id
        preset_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    clean_tags = ",".join([t.strip().lower() for t in tags.split(",") if t.strip()])
    c.execute("""
    UPDATE custom_screentone_presets
    SET tags = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (clean_tags, preset_id))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


def delete_screentone_preset(conn: Optional[sqlite3.Connection] = None, preset_id: str = "") -> bool:
    """Deletes a preset by ID."""
    if isinstance(conn, str) and not preset_id:
        preset_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("DELETE FROM custom_screentone_presets WHERE id = ?", (preset_id,))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


# --- 2. USER UPLOADED SVG CODES ---

def save_uploaded_svg(conn: Optional[sqlite3.Connection] = None, data: Dict[str, Any] = None) -> str:
    """Persists a user-uploaded or pasted SVG screentone code."""
    if data is None and isinstance(conn, dict):
        data = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    svg_id = data.get("id") or f"svg_{uuid.uuid4().hex[:10]}"

    tags_raw = data.get("tags") or ""
    if isinstance(tags_raw, list):
        tags = ",".join([t.strip().lower() for t in tags_raw if t.strip()])
    else:
        tags = ",".join([t.strip().lower() for t in tags_raw.split(",") if t.strip()])

    c.execute("""
    INSERT INTO user_uploaded_svgs (
        id, title, svg_content, category, tags, author, notes, preview_data_uri, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,
        svg_content=excluded.svg_content,
        category=excluded.category,
        tags=excluded.tags,
        author=excluded.author,
        notes=excluded.notes,
        preview_data_uri=excluded.preview_data_uri,
        updated_at=CURRENT_TIMESTAMP
    """, (
        svg_id,
        data.get("title", "Custom SVG Pattern"),
        _compress_svg(data.get("svg_content", "")),
        data.get("category", "Custom SVG"),
        tags,
        data.get("author", "User"),
        data.get("notes", ""),
        f"/api/creative-assets/uploaded-svgs/{svg_id}/preview.svg"
    ))
    connection.commit()
    if should_close:
        connection.close()
    return svg_id


def get_uploaded_svgs(conn: Optional[sqlite3.Connection] = None, tag: Optional[str] = None) -> List[Dict[str, Any]]:
    """Retrieves all user-uploaded SVGs, optionally filtered by tag."""
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    query = "SELECT * FROM user_uploaded_svgs WHERE 1=1"
    params = []

    if tag and tag.strip():
        clean_tag = tag.strip().lower()
        query += " AND (tags LIKE ? OR tags = ?)"
        params.extend([f"%{clean_tag}%", clean_tag])

    query += " ORDER BY updated_at DESC"
    c.execute(query, tuple(params))
    rows = c.fetchall()

    svgs = []
    for r in rows:
        item = dict(r)
        item["svg_content"] = _decompress_svg(item.get("svg_content"))
        item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
        preview_url = f"/api/creative-assets/uploaded-svgs/{item['id']}/preview.svg"
        item["preview_url"] = preview_url
        item["preview_data_uri"] = preview_url
        svgs.append(item)
    if should_close:
        connection.close()
    return svgs


def get_uploaded_svg_by_id(conn: Optional[sqlite3.Connection] = None, svg_id: str = "") -> Optional[Dict[str, Any]]:
    """Fetches a single uploaded SVG by ID."""
    if isinstance(conn, str) and not svg_id:
        svg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("SELECT * FROM user_uploaded_svgs WHERE id = ?", (svg_id,))
    row = c.fetchone()
    if not row:
        if should_close:
            connection.close()
        return None
    item = dict(row)
    item["svg_content"] = _decompress_svg(item.get("svg_content"))
    item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
    preview_url = f"/api/creative-assets/uploaded-svgs/{item['id']}/preview.svg"
    item["preview_url"] = preview_url
    item["preview_data_uri"] = preview_url
    if should_close:
        connection.close()
    return item


def update_uploaded_svg(
    conn: Optional[sqlite3.Connection] = None,
    svg_id: str = "",
    title: Optional[str] = None,
    category: Optional[str] = None,
    author: Optional[str] = None,
    tags: Optional[str] = None
) -> bool:
    """Updates title, category, author, and/or tags on an existing uploaded SVG screentone."""
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    clean_tags = ",".join([t.strip().lower() for t in tags.split(",") if t.strip()]) if tags is not None else None
    c.execute("""
    UPDATE user_uploaded_svgs
    SET title = COALESCE(?, title),
        category = COALESCE(?, category),
        author = COALESCE(?, author),
        tags = COALESCE(?, tags),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (title, category, author, clean_tags, svg_id))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


def update_uploaded_svg_tags(conn: Optional[sqlite3.Connection] = None, svg_id: str = "", tags: str = "") -> bool:
    """Updates the tags on an uploaded SVG."""
    if isinstance(conn, str) and not tags:
        tags = svg_id
        svg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    clean_tags = ",".join([t.strip().lower() for t in tags.split(",") if t.strip()])
    c.execute("""
    UPDATE user_uploaded_svgs
    SET tags = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (clean_tags, svg_id))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


def delete_uploaded_svg(conn: Optional[sqlite3.Connection] = None, svg_id: str = "") -> bool:
    """Deletes an uploaded SVG by ID."""
    if isinstance(conn, str) and not svg_id:
        svg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("DELETE FROM user_uploaded_svgs WHERE id = ?", (svg_id,))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


# --- 3. USER UPLOADED MANGA BACKGROUNDS ---

def save_uploaded_background(conn: Optional[sqlite3.Connection] = None, data: Dict[str, Any] = None) -> str:
    """Persists a user-uploaded or pasted manga background SVG."""
    if data is None and isinstance(conn, dict):
        data = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    bg_id = data.get("id") or f"bg_{uuid.uuid4().hex[:10]}"

    tags_raw = data.get("tags") or ""
    if isinstance(tags_raw, list):
        tags = ",".join([t.strip().lower() for t in tags_raw if t.strip()])
    else:
        tags = ",".join([t.strip().lower() for t in tags_raw.split(",") if t.strip()])

    c.execute("""
    INSERT INTO user_uploaded_backgrounds (
        id, title, svg_content, category, tags, author, notes, preview_data_uri, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(id) DO UPDATE SET
        title=excluded.title,
        svg_content=excluded.svg_content,
        category=excluded.category,
        tags=excluded.tags,
        author=excluded.author,
        notes=excluded.notes,
        preview_data_uri=excluded.preview_data_uri,
        updated_at=CURRENT_TIMESTAMP
    """, (
        bg_id,
        data.get("title", "Manga Background"),
        _compress_svg(data.get("svg_content", "")),
        data.get("category", "Urban"),
        tags,
        data.get("author", "User"),
        data.get("notes", ""),
        f"/api/creative-assets/backgrounds/{bg_id}/preview.svg"
    ))
    connection.commit()
    if should_close:
        connection.close()
    return bg_id


def get_uploaded_backgrounds(
    conn: Optional[sqlite3.Connection] = None,
    tag: Optional[str] = None,
    category: Optional[str] = None
) -> List[Dict[str, Any]]:
    """Retrieves all manga backgrounds, optionally filtered by tag or category."""
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    query = "SELECT * FROM user_uploaded_backgrounds WHERE 1=1"
    params = []

    if category and category != "all":
        query += " AND category = ?"
        params.append(category)

    if tag and tag.strip():
        clean_tag = tag.strip().lower()
        query += " AND (tags LIKE ? OR tags = ?)"
        params.extend([f"%{clean_tag}%", clean_tag])

    query += " ORDER BY updated_at DESC"
    c.execute(query, tuple(params))
    rows = c.fetchall()

    bgs = []
    for r in rows:
        item = dict(r)
        item["svg_content"] = _decompress_svg(item.get("svg_content"))
        item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
        preview_url = f"/api/creative-assets/backgrounds/{item['id']}/preview.svg"
        item["preview_url"] = preview_url
        item["preview_data_uri"] = preview_url
        bgs.append(item)
    if should_close:
        connection.close()
    return bgs


def get_uploaded_background_by_id(conn: Optional[sqlite3.Connection] = None, bg_id: str = "") -> Optional[Dict[str, Any]]:
    """Fetches a single manga background by ID."""
    if isinstance(conn, str) and not bg_id:
        bg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("SELECT * FROM user_uploaded_backgrounds WHERE id = ?", (bg_id,))
    row = c.fetchone()
    if not row:
        if should_close:
            connection.close()
        return None
    item = dict(row)
    item["svg_content"] = _decompress_svg(item.get("svg_content"))
    item["tag_list"] = [t for t in (item.get("tags") or "").split(",") if t]
    preview_url = f"/api/creative-assets/backgrounds/{item['id']}/preview.svg"
    item["preview_url"] = preview_url
    item["preview_data_uri"] = preview_url
    if should_close:
        connection.close()
    return item


def update_uploaded_background(
    conn: Optional[sqlite3.Connection] = None,
    bg_id: str = "",
    title: Optional[str] = None,
    category: Optional[str] = None,
    author: Optional[str] = None,
    tags: Optional[str] = None
) -> bool:
    """Updates title, category, author, and/or tags on an existing manga background."""
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    clean_tags = ",".join([t.strip().lower() for t in tags.split(",") if t.strip()]) if tags is not None else None
    c.execute("""
    UPDATE user_uploaded_backgrounds
    SET title = COALESCE(?, title),
        category = COALESCE(?, category),
        author = COALESCE(?, author),
        tags = COALESCE(?, tags),
        updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (title, category, author, clean_tags, bg_id))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


def update_uploaded_background_tags(conn: Optional[sqlite3.Connection] = None, bg_id: str = "", tags: str = "") -> bool:
    """Updates the tags on a manga background."""
    if isinstance(conn, str) and not tags:
        tags = bg_id
        bg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    clean_tags = ",".join([t.strip().lower() for t in tags.split(",") if t.strip()])
    c.execute("""
    UPDATE user_uploaded_backgrounds
    SET tags = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
    """, (clean_tags, bg_id))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


def delete_uploaded_background(conn: Optional[sqlite3.Connection] = None, bg_id: str = "") -> bool:
    """Deletes a manga background by ID."""
    if isinstance(conn, str) and not bg_id:
        bg_id = conn
        conn = None

    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    c.execute("DELETE FROM user_uploaded_backgrounds WHERE id = ?", (bg_id,))
    connection.commit()
    ok = c.rowcount > 0
    if should_close:
        connection.close()
    return ok


# --- 4. UNIVERSAL TAG CLOUD ---

def get_screentone_tag_cloud(conn: Optional[sqlite3.Connection] = None) -> List[Dict[str, Any]]:
    """
    Aggregates all unique tags from custom presets, uploaded SVGs,
    and manga backgrounds with their occurrence counts.
    """
    connection, should_close = _ensure_connection(conn)
    c = connection.cursor()
    tag_counts: Dict[str, int] = {}

    # 1. From custom presets
    c.execute("SELECT tags FROM custom_screentone_presets WHERE tags != ''")
    for row in c.fetchall():
        tags = row["tags"].split(",")
        for t in tags:
            cleaned = t.strip().lower()
            if cleaned:
                tag_counts[cleaned] = tag_counts.get(cleaned, 0) + 1

    # 2. From uploaded SVGs
    c.execute("SELECT tags FROM user_uploaded_svgs WHERE tags != ''")
    for row in c.fetchall():
        tags = row["tags"].split(",")
        for t in tags:
            cleaned = t.strip().lower()
            if cleaned:
                tag_counts[cleaned] = tag_counts.get(cleaned, 0) + 1

    # 3. From uploaded Backgrounds
    c.execute("SELECT tags FROM user_uploaded_backgrounds WHERE tags != ''")
    for row in c.fetchall():
        tags = row["tags"].split(",")
        for t in tags:
            cleaned = t.strip().lower()
            if cleaned:
                tag_counts[cleaned] = tag_counts.get(cleaned, 0) + 1

    result = [
        {"tag": k, "count": v}
        for k, v in sorted(tag_counts.items(), key=lambda item: (-item[1], item[0]))
    ]
    if should_close:
        connection.close()
    return result
