"""
Comic Radar OS - Hierarchical Comic Ontology Subsystem (db_comic_ontology.py)
Implements Layer B of the Comic Market Decision Intelligence System (CMDIS).

Transitions from flat product records (isolated ASIN/ISBN entries) to a true
multi-tier relational publishing ontology:
  Franchise (Universe / Intellectual Property)
    └── Series (Sequential Narrative Line)
          ├── Volume (Individual Book Unit in Series)
          │     └── Edition (Physical Paperback, Deluxe HC, Omnibus, Kindle, etc.)
          └── Creative Team (Writer, Line Artist, Colorist, Letterer, Editor)
"""

import sqlite3
import re
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from core.config import WORKSPACE_DB_PATH


def slugify(text: str) -> str:
    """Generates a clean URL/database safe slug."""
    text = text.strip().lower()
    text = re.sub(r"[^\w\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-") or "untitled"


def get_ontology_connection():
    """Returns a SQLite connection to workspace.db with Row factory."""
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_comic_ontology_tables(conn=None):
    """Initializes the relational comic ontology schema in workspace.db."""
    should_close = False
    if conn is None:
        conn = get_ontology_connection()
        should_close = True

    c = conn.cursor()

    # 1. Franchises / IP Universes
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_franchises (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        publisher_name TEXT DEFAULT '',
        description TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_franchises_slug ON comic_franchises(slug)")

    # 2. Series / Narrative Lines
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_series (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        franchise_id INTEGER,
        title TEXT NOT NULL,
        slug TEXT NOT NULL UNIQUE,
        format_profile TEXT DEFAULT 'standard_graphic_novel',
        status TEXT DEFAULT 'ongoing',
        target_audience TEXT DEFAULT 'general',
        primary_genre TEXT DEFAULT 'comics',
        synopsis TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (franchise_id) REFERENCES comic_franchises(id) ON DELETE SET NULL
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_series_slug ON comic_series(slug)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_series_franchise ON comic_series(franchise_id)")

    # 3. Volumes / Collected Books
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_volumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        series_id INTEGER NOT NULL,
        volume_number INTEGER NOT NULL,
        title TEXT NOT NULL,
        page_count INTEGER DEFAULT 0,
        release_date TEXT DEFAULT '',
        isbn13 TEXT DEFAULT '',
        asin TEXT DEFAULT '',
        cover_concept TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(series_id, volume_number),
        FOREIGN KEY (series_id) REFERENCES comic_series(id) ON DELETE CASCADE
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_volumes_series ON comic_volumes(series_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_volumes_asin ON comic_volumes(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_volumes_isbn13 ON comic_volumes(isbn13)")

    # 4. Editions / Format Variants
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_editions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        volume_id INTEGER NOT NULL,
        edition_type TEXT NOT NULL,
        price REAL DEFAULT 0.0,
        binding TEXT DEFAULT 'paperback',
        color_mode TEXT DEFAULT 'full_color',
        isbn10 TEXT DEFAULT '',
        isbn13 TEXT DEFAULT '',
        asin TEXT DEFAULT '',
        notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (volume_id) REFERENCES comic_volumes(id) ON DELETE CASCADE
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_editions_volume ON comic_editions(volume_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_editions_asin ON comic_editions(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_editions_isbn13 ON comic_editions(isbn13)")

    # 5. Creators
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_creators (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL UNIQUE,
        slug TEXT NOT NULL UNIQUE,
        primary_role TEXT DEFAULT 'writer',
        bio TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_creators_slug ON comic_creators(slug)")

    # 6. Creative Teams (Relational M:N mapping)
    c.execute("""
    CREATE TABLE IF NOT EXISTS comic_creative_teams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        series_id INTEGER NOT NULL,
        creator_id INTEGER NOT NULL,
        role TEXT NOT NULL,
        volume_id INTEGER,
        credit_order INTEGER DEFAULT 1,
        UNIQUE(series_id, creator_id, role, volume_id),
        FOREIGN KEY (series_id) REFERENCES comic_series(id) ON DELETE CASCADE,
        FOREIGN KEY (creator_id) REFERENCES comic_creators(id) ON DELETE CASCADE,
        FOREIGN KEY (volume_id) REFERENCES comic_volumes(id) ON DELETE CASCADE
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_teams_series ON comic_creative_teams(series_id)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_teams_creator ON comic_creative_teams(creator_id)")

    conn.commit()
    if should_close:
        conn.close()


# --- Franchise Operations ---

def create_or_get_franchise(name: str, publisher_name: str = "", description: str = "") -> Dict[str, Any]:
    """Creates a franchise if it does not exist, or returns the existing record."""
    clean_name = name.strip()
    slug = slugify(clean_name)
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_franchises WHERE slug = ?", (slug,))
    row = c.fetchone()
    if row:
        conn.close()
        return dict(row)

    c.execute(
        """
        INSERT INTO comic_franchises (name, slug, publisher_name, description, updated_at)
        VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)
        """,
        (clean_name, slug, publisher_name.strip(), description.strip())
    )
    conn.commit()
    franchise_id = c.lastrowid
    c.execute("SELECT * FROM comic_franchises WHERE id = ?", (franchise_id,))
    new_row = dict(c.fetchone())
    conn.close()
    return new_row


def list_franchises() -> List[Dict[str, Any]]:
    """Lists all registered comic franchises."""
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_franchises ORDER BY name ASC")
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


# --- Series Operations ---

def create_or_get_series(
    title: str,
    franchise_id: Optional[int] = None,
    format_profile: str = "standard_graphic_novel",
    status: str = "ongoing",
    target_audience: str = "general",
    primary_genre: str = "comics",
    synopsis: str = ""
) -> Dict[str, Any]:
    """Creates or retrieves a series under a franchise."""
    clean_title = title.strip()
    slug = slugify(clean_title)
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_series WHERE slug = ?", (slug,))
    row = c.fetchone()
    if row:
        conn.close()
        return dict(row)

    c.execute(
        """
        INSERT INTO comic_series (
            franchise_id, title, slug, format_profile, status, target_audience, primary_genre, synopsis, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        """,
        (franchise_id, clean_title, slug, format_profile, status, target_audience, primary_genre, synopsis)
    )
    conn.commit()
    series_id = c.lastrowid
    c.execute("SELECT * FROM comic_series WHERE id = ?", (series_id,))
    new_row = dict(c.fetchone())
    conn.close()
    return new_row


def get_series_by_id(series_id: int) -> Optional[Dict[str, Any]]:
    """Retrieves a single series record by its ID."""
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_series WHERE id = ?", (series_id,))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None


# --- Volume Operations ---

def add_or_update_volume(
    series_id: int,
    volume_number: int,
    title: str = "",
    page_count: int = 0,
    release_date: str = "",
    isbn13: str = "",
    asin: str = "",
    cover_concept: str = ""
) -> Dict[str, Any]:
    """Upserts a specific volume in a comic series."""
    clean_title = title.strip() or f"Volume {volume_number}"
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute(
        """
        INSERT INTO comic_volumes (
            series_id, volume_number, title, page_count, release_date, isbn13, asin, cover_concept, updated_at
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
        ON CONFLICT(series_id, volume_number) DO UPDATE SET
            title = excluded.title,
            page_count = CASE WHEN excluded.page_count > 0 THEN excluded.page_count ELSE comic_volumes.page_count END,
            release_date = CASE WHEN excluded.release_date != '' THEN excluded.release_date ELSE comic_volumes.release_date END,
            isbn13 = CASE WHEN excluded.isbn13 != '' THEN excluded.isbn13 ELSE comic_volumes.isbn13 END,
            asin = CASE WHEN excluded.asin != '' THEN excluded.asin ELSE comic_volumes.asin END,
            cover_concept = CASE WHEN excluded.cover_concept != '' THEN excluded.cover_concept ELSE comic_volumes.cover_concept END,
            updated_at = CURRENT_TIMESTAMP
        """,
        (series_id, volume_number, clean_title, page_count, release_date.strip(), isbn13.strip(), asin.strip(), cover_concept.strip())
    )
    conn.commit()
    c.execute("SELECT * FROM comic_volumes WHERE series_id = ? AND volume_number = ?", (series_id, volume_number))
    vol = dict(c.fetchone())
    conn.close()
    return vol


def list_volumes_for_series(series_id: int) -> List[Dict[str, Any]]:
    """Returns all volumes of a series ordered by volume number."""
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_volumes WHERE series_id = ? ORDER BY volume_number ASC", (series_id,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


# --- Edition Operations ---

def add_or_update_edition(
    volume_id: int,
    edition_type: str,
    price: float = 0.0,
    binding: str = "paperback",
    color_mode: str = "full_color",
    isbn10: str = "",
    isbn13: str = "",
    asin: str = "",
    notes: str = ""
) -> Dict[str, Any]:
    """Adds an edition (e.g. Paperback, Hardcover, Kindle) to a specific volume."""
    conn = get_ontology_connection()
    c = conn.cursor()
    # Check if an edition of this type already exists for this volume
    c.execute(
        "SELECT id FROM comic_editions WHERE volume_id = ? AND edition_type = ?",
        (volume_id, edition_type.strip().lower())
    )
    existing = c.fetchone()
    if existing:
        c.execute(
            """
            UPDATE comic_editions
            SET price = ?, binding = ?, color_mode = ?, isbn10 = ?, isbn13 = ?, asin = ?, notes = ?
            WHERE id = ?
            """,
            (price, binding, color_mode, isbn10.strip(), isbn13.strip(), asin.strip(), notes.strip(), existing["id"])
        )
        edition_id = existing["id"]
    else:
        c.execute(
            """
            INSERT INTO comic_editions (
                volume_id, edition_type, price, binding, color_mode, isbn10, isbn13, asin, notes
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (volume_id, edition_type.strip().lower(), price, binding, color_mode, isbn10.strip(), isbn13.strip(), asin.strip(), notes.strip())
        )
        edition_id = c.lastrowid

    conn.commit()
    c.execute("SELECT * FROM comic_editions WHERE id = ?", (edition_id,))
    edition = dict(c.fetchone())
    conn.close()
    return edition


def list_editions_for_volume(volume_id: int) -> List[Dict[str, Any]]:
    """Returns all format editions for a given volume."""
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM comic_editions WHERE volume_id = ? ORDER BY id ASC", (volume_id,))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


# --- Creative Team Operations ---

def link_creator_to_series(
    series_id: int,
    creator_name: str,
    role: str = "writer",
    volume_id: Optional[int] = None,
    credit_order: int = 1
) -> Dict[str, Any]:
    """Ensures a creator exists and maps them to a series/volume with a designated creative role."""
    clean_name = creator_name.strip()
    slug = slugify(clean_name)
    clean_role = role.strip().lower()

    conn = get_ontology_connection()
    c = conn.cursor()

    # Upsert creator
    c.execute("SELECT id FROM comic_creators WHERE slug = ?", (slug,))
    creator_row = c.fetchone()
    if creator_row:
        creator_id = creator_row["id"]
    else:
        c.execute(
            "INSERT INTO comic_creators (name, slug, primary_role) VALUES (?, ?, ?)",
            (clean_name, slug, clean_role)
        )
        creator_id = c.lastrowid

    # Upsert creative team assignment
    c.execute(
        """
        INSERT INTO comic_creative_teams (series_id, creator_id, role, volume_id, credit_order)
        VALUES (?, ?, ?, ?, ?)
        ON CONFLICT(series_id, creator_id, role, volume_id) DO UPDATE SET
            credit_order = excluded.credit_order
        """,
        (series_id, creator_id, clean_role, volume_id, credit_order)
    )
    conn.commit()

    c.execute(
        """
        SELECT t.id, t.role, t.credit_order, t.volume_id, c.name as creator_name, c.slug as creator_slug
        FROM comic_creative_teams t
        JOIN comic_creators c ON t.creator_id = c.id
        WHERE t.series_id = ? AND t.creator_id = ? AND t.role = ?
        """,
        (series_id, creator_id, clean_role)
    )
    team_entry = dict(c.fetchone())
    conn.close()
    return team_entry


def get_creative_team_for_series(series_id: int) -> List[Dict[str, Any]]:
    """Returns the creative credits mapped to a series."""
    conn = get_ontology_connection()
    c = conn.cursor()
    c.execute(
        """
        SELECT t.id, t.role, t.credit_order, t.volume_id, c.id as creator_id, c.name as creator_name, c.slug as creator_slug
        FROM comic_creative_teams t
        JOIN comic_creators c ON t.creator_id = c.id
        WHERE t.series_id = ?
        ORDER BY t.credit_order ASC, t.role ASC
        """,
        (series_id,)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


# --- Hierarchical Aggregation & Identity Resolution ---

def get_series_hierarchy(series_id: int) -> Optional[Dict[str, Any]]:
    """
    Returns the complete relational hierarchy:
    Franchise -> Series -> Creative Team -> Volumes (each containing Editions).
    """
    conn = get_ontology_connection()
    c = conn.cursor()

    c.execute("SELECT * FROM comic_series WHERE id = ?", (series_id,))
    series_row = c.fetchone()
    if not series_row:
        conn.close()
        return None

    series_data = dict(series_row)

    # Attach Franchise
    if series_data.get("franchise_id"):
        c.execute("SELECT * FROM comic_franchises WHERE id = ?", (series_data["franchise_id"],))
        f_row = c.fetchone()
        series_data["franchise"] = dict(f_row) if f_row else None
    else:
        series_data["franchise"] = None

    # Attach Creative Team
    c.execute(
        """
        SELECT t.role, t.credit_order, t.volume_id, c.name, c.slug
        FROM comic_creative_teams t
        JOIN comic_creators c ON t.creator_id = c.id
        WHERE t.series_id = ?
        ORDER BY t.credit_order ASC
        """,
        (series_id,)
    )
    series_data["creative_team"] = [dict(r) for r in c.fetchall()]

    # Attach Volumes & Editions
    c.execute("SELECT * FROM comic_volumes WHERE series_id = ? ORDER BY volume_number ASC", (series_id,))
    volumes = [dict(r) for r in c.fetchall()]

    for vol in volumes:
        c.execute("SELECT * FROM comic_editions WHERE volume_id = ? ORDER BY id ASC", (vol["id"],))
        vol["editions"] = [dict(e) for e in c.fetchall()]

    series_data["volumes"] = volumes
    series_data["total_volumes"] = len(volumes)
    conn.close()
    return series_data


def resolve_comic_identity(identifier: str) -> Optional[Dict[str, Any]]:
    """
    Resolves an ASIN, ISBN-10, or ISBN-13 into its full ontological context:
    Edition -> Volume -> Series -> Franchise.
    """
    clean_id = identifier.strip().upper()
    conn = get_ontology_connection()
    c = conn.cursor()

    # 1. Search in editions
    c.execute(
        """
        SELECT e.*, v.series_id, v.volume_number, v.title as volume_title
        FROM comic_editions e
        JOIN comic_volumes v ON e.volume_id = v.id
        WHERE UPPER(e.asin) = ? OR UPPER(e.isbn13) = ? OR UPPER(e.isbn10) = ?
        LIMIT 1
        """,
        (clean_id, clean_id, clean_id)
    )
    row = c.fetchone()

    # 2. If not matched in editions, search volumes directly
    if not row:
        c.execute(
            """
            SELECT NULL as id, id as volume_id, 'primary' as edition_type, 0.0 as price, '' as binding,
                   '' as color_mode, '' as isbn10, isbn13, asin, '' as notes, created_at,
                   series_id, volume_number, title as volume_title
            FROM comic_volumes
            WHERE UPPER(asin) = ? OR UPPER(isbn13) = ?
            LIMIT 1
            """,
            (clean_id, clean_id)
        )
        row = c.fetchone()

    if not row:
        conn.close()
        return None

    matched_edition = dict(row)
    series_id = matched_edition["series_id"]
    conn.close()

    hierarchy = get_series_hierarchy(series_id)
    if not hierarchy:
        return None

    return {
        "matched_identifier": clean_id,
        "matched_volume_number": matched_edition["volume_number"],
        "matched_edition_type": matched_edition.get("edition_type", "primary"),
        "series": hierarchy
    }
