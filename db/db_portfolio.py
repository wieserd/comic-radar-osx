"""
Comic Radar OS - Portfolio & Series Tracking Engine (db/db_portfolio.py)
Manages user creator catalog HQ (my_books) and automated multi-volume series tracking.
Extracted to maintain strict file headroom and modular domain separation.
All text strictly in English.
"""
import datetime
import re
import sqlite3
from core.config import WORKSPACE_DB_PATH


def get_workspace_connection():
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


# ----------------- MY BOOKS (CREATOR CATALOG HQ) -----------------

def add_or_update_my_book(book_data: dict) -> dict:
    """
    Inserts or updates a creator's book in the portfolio.
    """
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
    """
    Fetches all books in the creator catalog portfolio.
    """
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM my_books ORDER BY updated_at DESC")
    books = [dict(row) for row in c.fetchall()]
    conn.close()
    return books


def get_my_book_by_asin(asin: str) -> dict:
    """
    Fetches a specific portfolio book by ASIN.
    """
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    row = c.fetchone()
    conn.close()
    return dict(row) if row else None


def delete_my_book(asin: str) -> bool:
    """
    Deletes a book from the creator catalog portfolio.
    """
    conn = get_workspace_connection()
    c = conn.cursor()
    c.execute("DELETE FROM my_books WHERE asin = ?", (asin.strip().upper(),))
    deleted = c.rowcount > 0
    conn.commit()
    conn.close()
    return deleted


def update_my_book_notes(asin: str, notes: str) -> bool:
    """
    Updates creator private notes on a portfolio book.
    """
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


# ----------------- SERIES CATALOG & VOLUME TRACKING -----------------

def normalize_series_slug(title: str) -> str:
    """
    Normalizes a series title into a URL and DB friendly slug.
    """
    if not title:
        return "unknown-series"
    clean = title.lower().replace("/", "-")
    clean = re.sub(r"[^\w\s-]", "", clean)
    return re.sub(r"[-\s]+", "-", clean).strip("-")


def upsert_series_catalog(series_title: str, author: str = "", publisher: str = "", total_volumes: int = 1, amazon_url: str = "") -> dict:
    """
    Upserts a series catalog master row.
    """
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
    """
    Upserts an individual volume record for a tracked series.
    """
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
    """
    Fetches full metadata and all tracked volume rows for a series.
    """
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
    """
    Finds the series parent associated with a given book ASIN.
    """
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
    """
    Lists tracked series ordered by last checked timestamp.
    """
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
