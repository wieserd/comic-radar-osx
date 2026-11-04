"""
Comic Radar OS - Historical Time-Series Warehouse Subsystem (db_historical_warehouse.py)
Implements Layer C of the Comic Market Decision Intelligence System (CMDIS).

Maintains longitudinal time-series data in workspace.db:
1. bsr_history: Tracks hourly/daily sales rank trajectories and detects ranking drops/spikes.
2. price_history: Logs price promotions, discounts, and margin shifts.
3. review_velocity_history: Calculates review accumulation rate (reviews/week) and rating drift.
4. genre_benchmark_history: Records category medians and market concentration metrics over time.
"""

import sqlite3
from datetime import datetime, timezone, timedelta
from typing import Any, Dict, List, Optional
from core.config import WORKSPACE_DB_PATH


def utc_now_iso() -> str:
    """Returns current UTC timestamp in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


def get_warehouse_connection():
    """Returns a SQLite connection to workspace.db with Row factory."""
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_historical_warehouse_tables(conn=None):
    """Initializes the historical time-series warehouse tables in workspace.db."""
    should_close = False
    if conn is None:
        conn = get_warehouse_connection()
        should_close = True

    c = conn.cursor()

    # 1. BSR Time-Series History
    c.execute("""
    CREATE TABLE IF NOT EXISTS bsr_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asin TEXT NOT NULL,
        bsr_rank INTEGER NOT NULL,
        category_key TEXT DEFAULT 'comics',
        captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_bsr_hist_asin ON bsr_history(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_bsr_hist_captured ON bsr_history(captured_at)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_bsr_hist_asin_date ON bsr_history(asin, captured_at)")

    # 2. Price History & Promotions
    c.execute("""
    CREATE TABLE IF NOT EXISTS price_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asin TEXT NOT NULL,
        price REAL NOT NULL,
        list_price REAL,
        discount_pct REAL DEFAULT 0.0,
        captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_price_hist_asin ON price_history(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_price_hist_captured ON price_history(captured_at)")

    # 3. Review Velocity & Sentiment Drift
    c.execute("""
    CREATE TABLE IF NOT EXISTS review_velocity_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        asin TEXT NOT NULL,
        reviews_count INTEGER NOT NULL,
        rating_score REAL DEFAULT 0.0,
        delta_reviews INTEGER DEFAULT 0,
        velocity_per_week REAL DEFAULT 0.0,
        captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_rev_hist_asin ON review_velocity_history(asin)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_rev_hist_captured ON review_velocity_history(captured_at)")

    # 4. Genre Category Benchmark Longitudinal History
    c.execute("""
    CREATE TABLE IF NOT EXISTS genre_benchmark_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        genre_slug TEXT NOT NULL,
        median_bsr REAL NOT NULL,
        median_price REAL NOT NULL,
        median_reviews REAL DEFAULT 0.0,
        top10_share_pct REAL DEFAULT 0.0,
        captured_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_genre_bench_slug ON genre_benchmark_history(genre_slug)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_genre_bench_captured ON genre_benchmark_history(captured_at)")

    conn.commit()
    if should_close:
        conn.close()


# --- Recording Operations ---

def record_bsr_snapshot(
    asin: str,
    bsr_rank: int,
    category_key: str = "comics",
    captured_at: Optional[str] = None
) -> int:
    """Records an empirical sales rank point for an ASIN."""
    if not asin or bsr_rank <= 0:
        return 0

    clean_asin = asin.strip().upper()
    ts = captured_at or utc_now_iso()

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        INSERT INTO bsr_history (asin, bsr_rank, category_key, captured_at)
        VALUES (?, ?, ?, ?)
        """,
        (clean_asin, int(bsr_rank), category_key.strip(), ts)
    )
    conn.commit()
    row_id = c.lastrowid
    conn.close()
    return row_id


def record_price_snapshot(
    asin: str,
    price: float,
    list_price: Optional[float] = None,
    captured_at: Optional[str] = None
) -> int:
    """Records a retail price snapshot and calculates discount percentage if list price exists."""
    if not asin or price < 0:
        return 0

    clean_asin = asin.strip().upper()
    ts = captured_at or utc_now_iso()

    discount_pct = 0.0
    if list_price and list_price > price:
        discount_pct = round(((list_price - price) / list_price) * 100.0, 2)

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        INSERT INTO price_history (asin, price, list_price, discount_pct, captured_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (clean_asin, float(price), float(list_price) if list_price is not None else None, discount_pct, ts)
    )
    conn.commit()
    row_id = c.lastrowid
    conn.close()
    return row_id


def record_review_snapshot(
    asin: str,
    reviews_count: int,
    rating_score: float = 0.0,
    captured_at: Optional[str] = None
) -> int:
    """
    Records a review count and rating snapshot. Automatically queries the prior
    snapshot to calculate delta_reviews and annualized/weekly review velocity.
    """
    if not asin or reviews_count < 0:
        return 0

    clean_asin = asin.strip().upper()
    ts = captured_at or utc_now_iso()

    conn = get_warehouse_connection()
    c = conn.cursor()

    # Find previous snapshot to calculate delta and velocity
    c.execute(
        """
        SELECT reviews_count, captured_at
        FROM review_velocity_history
        WHERE asin = ?
        ORDER BY captured_at DESC
        LIMIT 1
        """,
        (clean_asin,)
    )
    prev = c.fetchone()

    delta_reviews = 0
    velocity_per_week = 0.0

    if prev:
        prev_count = prev["reviews_count"]
        delta_reviews = max(0, reviews_count - prev_count)
        try:
            prev_time = datetime.fromisoformat(prev["captured_at"].replace("Z", "+00:00"))
            curr_time = datetime.fromisoformat(ts.replace("Z", "+00:00"))
            days_diff = max(0.1, (curr_time - prev_time).total_seconds() / 86400.0)
            velocity_per_week = round((delta_reviews / days_diff) * 7.0, 2)
        except Exception:
            velocity_per_week = float(delta_reviews)

    c.execute(
        """
        INSERT INTO review_velocity_history (
            asin, reviews_count, rating_score, delta_reviews, velocity_per_week, captured_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (clean_asin, int(reviews_count), float(rating_score), delta_reviews, velocity_per_week, ts)
    )
    conn.commit()
    row_id = c.lastrowid
    conn.close()
    return row_id


def record_genre_benchmark(
    genre_slug: str,
    median_bsr: float,
    median_price: float,
    median_reviews: float = 0.0,
    top10_share_pct: float = 0.0,
    captured_at: Optional[str] = None
) -> int:
    """Records weekly or daily category median benchmarks for longitudinal market analysis."""
    clean_slug = genre_slug.strip().lower()
    ts = captured_at or utc_now_iso()

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        INSERT INTO genre_benchmark_history (
            genre_slug, median_bsr, median_price, median_reviews, top10_share_pct, captured_at
        )
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (clean_slug, float(median_bsr), float(median_price), float(median_reviews), float(top10_share_pct), ts)
    )
    conn.commit()
    row_id = c.lastrowid
    conn.close()
    return row_id


# --- Query & Trajectory Operations ---

def get_bsr_history(asin: str, days: int = 90) -> List[Dict[str, Any]]:
    """Returns chronological BSR data points for an ASIN within the lookback window."""
    clean_asin = asin.strip().upper()
    cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        SELECT bsr_rank, category_key, captured_at
        FROM bsr_history
        WHERE asin = ? AND captured_at >= ?
        ORDER BY captured_at ASC
        """,
        (clean_asin, cutoff)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def get_price_history(asin: str, days: int = 90) -> List[Dict[str, Any]]:
    """Returns price points and discount history for an ASIN."""
    clean_asin = asin.strip().upper()
    cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        SELECT price, list_price, discount_pct, captured_at
        FROM price_history
        WHERE asin = ? AND captured_at >= ?
        ORDER BY captured_at ASC
        """,
        (clean_asin, cutoff)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def get_review_history(asin: str, days: int = 90) -> List[Dict[str, Any]]:
    """Returns review growth history and velocity metrics."""
    clean_asin = asin.strip().upper()
    cutoff = (datetime.now(timezone.utc) - timedelta(days=days)).isoformat()

    conn = get_warehouse_connection()
    c = conn.cursor()
    c.execute(
        """
        SELECT reviews_count, rating_score, delta_reviews, velocity_per_week, captured_at
        FROM review_velocity_history
        WHERE asin = ? AND captured_at >= ?
        ORDER BY captured_at ASC
        """,
        (clean_asin, cutoff)
    )
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows


def calculate_asin_trajectory_summary(asin: str) -> Dict[str, Any]:
    """
    Computes directional momentum indicators for an ASIN:
    - Latest BSR rank
    - Net rank change over 7d and 30d
    - Direction: 'accelerating' (rank improving), 'stable', or 'decaying'
    - Total reviews accumulated and weekly review velocity
    """
    clean_asin = asin.strip().upper()
    conn = get_warehouse_connection()
    c = conn.cursor()

    # Get latest BSR
    c.execute(
        "SELECT bsr_rank, captured_at FROM bsr_history WHERE asin = ? ORDER BY captured_at DESC LIMIT 1",
        (clean_asin,)
    )
    latest_row = c.fetchone()
    if not latest_row:
        conn.close()
        return {
            "asin": clean_asin,
            "has_history": False,
            "status": "No historical data recorded"
        }

    current_bsr = latest_row["bsr_rank"]

    # 7-day lookback
    seven_days_ago = (datetime.now(timezone.utc) - timedelta(days=7)).isoformat()
    c.execute(
        """
        SELECT bsr_rank FROM bsr_history
        WHERE asin = ? AND captured_at <= ?
        ORDER BY captured_at DESC LIMIT 1
        """,
        (clean_asin, seven_days_ago)
    )
    row_7d = c.fetchone()
    bsr_7d = row_7d["bsr_rank"] if row_7d else current_bsr

    # 30-day lookback
    thirty_days_ago = (datetime.now(timezone.utc) - timedelta(days=30)).isoformat()
    c.execute(
        """
        SELECT bsr_rank FROM bsr_history
        WHERE asin = ? AND captured_at <= ?
        ORDER BY captured_at DESC LIMIT 1
        """,
        (clean_asin, thirty_days_ago)
    )
    row_30d = c.fetchone()
    bsr_30d = row_30d["bsr_rank"] if row_30d else current_bsr

    # Review velocity summary
    c.execute(
        """
        SELECT reviews_count, rating_score, velocity_per_week
        FROM review_velocity_history
        WHERE asin = ? ORDER BY captured_at DESC LIMIT 1
        """,
        (clean_asin,)
    )
    rev_row = c.fetchone()

    conn.close()

    # Rank change: positive number means rank improved (e.g. from 500 to 200 = +300 improvement)
    rank_delta_7d = bsr_7d - current_bsr
    rank_delta_30d = bsr_30d - current_bsr

    if rank_delta_7d > 100:
        momentum = "accelerating"
    elif rank_delta_7d < -200:
        momentum = "decaying"
    else:
        momentum = "stable"

    return {
        "asin": clean_asin,
        "has_history": True,
        "current_bsr": current_bsr,
        "bsr_7d_ago": bsr_7d,
        "bsr_30d_ago": bsr_30d,
        "rank_delta_7d": rank_delta_7d,
        "rank_delta_30d": rank_delta_30d,
        "momentum": momentum,
        "latest_reviews_count": rev_row["reviews_count"] if rev_row else 0,
        "latest_rating": rev_row["rating_score"] if rev_row else 0.0,
        "review_velocity_per_week": rev_row["velocity_per_week"] if rev_row else 0.0
    }
