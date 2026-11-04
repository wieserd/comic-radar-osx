"""
Unit tests for Historical Time-Series Warehouse Subsystem (db/db_historical_warehouse.py)
"""
import pytest
import uuid
from datetime import datetime, timezone, timedelta
from db.db_historical_warehouse import (
    init_historical_warehouse_tables,
    record_bsr_snapshot,
    record_price_snapshot,
    record_review_snapshot,
    record_genre_benchmark,
    get_bsr_history,
    get_price_history,
    get_review_history,
    calculate_asin_trajectory_summary,
    utc_now_iso
)


@pytest.fixture(autouse=True)
def setup_warehouse_db():
    init_historical_warehouse_tables()


def test_bsr_recording_and_history():
    asin = f"TESTBSR_{uuid.uuid4().hex[:6].upper()}"
    now = datetime.now(timezone.utc)
    t1 = (now - timedelta(days=5)).isoformat()
    t2 = (now - timedelta(days=2)).isoformat()
    t3 = now.isoformat()

    record_bsr_snapshot(asin, 5400, category_key="manga", captured_at=t1)
    record_bsr_snapshot(asin, 3200, category_key="manga", captured_at=t2)
    record_bsr_snapshot(asin, 1100, category_key="manga", captured_at=t3)

    history = get_bsr_history(asin, days=7)
    assert len(history) == 3
    assert history[0]["bsr_rank"] == 5400
    assert history[2]["bsr_rank"] == 1100


def test_price_recording_and_discount():
    asin = f"TESTPRC_{uuid.uuid4().hex[:6].upper()}"
    # Price without list price
    row1 = record_price_snapshot(asin, 19.99)
    assert row1 > 0

    # Discounted price: list price $29.99, current $19.99 -> ~33.34% off
    row2 = record_price_snapshot(asin, price=19.99, list_price=29.99)
    assert row2 > 0

    history = get_price_history(asin, days=30)
    assert len(history) == 2
    discounted_entry = history[-1]
    assert discounted_entry["discount_pct"] > 30.0


def test_review_snapshot_delta_and_velocity():
    asin = f"TESTREV_{uuid.uuid4().hex[:6].upper()}"
    now = datetime.now(timezone.utc)
    t1 = (now - timedelta(days=14)).isoformat()
    t2 = (now - timedelta(days=7)).isoformat()
    t3 = now.isoformat()

    # Baseline 14 days ago: 100 reviews
    record_review_snapshot(asin, reviews_count=100, rating_score=4.6, captured_at=t1)

    # 7 days ago: 114 reviews (+14 in 7 days = ~14 reviews/week)
    record_review_snapshot(asin, reviews_count=114, rating_score=4.7, captured_at=t2)

    # Today: 135 reviews (+21 in 7 days = ~21 reviews/week)
    record_review_snapshot(asin, reviews_count=135, rating_score=4.8, captured_at=t3)

    history = get_review_history(asin, days=30)
    assert len(history) == 3
    assert history[0]["delta_reviews"] == 0
    assert history[1]["delta_reviews"] == 14
    assert history[1]["velocity_per_week"] >= 13.0
    assert history[2]["delta_reviews"] == 21
    assert history[2]["velocity_per_week"] >= 20.0


def test_genre_benchmark_recording():
    row = record_genre_benchmark(
        genre_slug="superhero",
        median_bsr=8400.0,
        median_price=16.99,
        median_reviews=240.0,
        top10_share_pct=42.5
    )
    assert row > 0


def test_trajectory_summary_momentum():
    asin = f"TESTTRAJ_{uuid.uuid4().hex[:6].upper()}"
    now = datetime.now(timezone.utc)

    # Simulate an accelerating title: BSR improved from 5000 (8 days ago) to 800 (today)
    t_past = (now - timedelta(days=8)).isoformat()
    t_now = now.isoformat()

    record_bsr_snapshot(asin, 5000, captured_at=t_past)
    record_bsr_snapshot(asin, 800, captured_at=t_now)
    record_review_snapshot(asin, 450, 4.8, captured_at=t_now)

    summary = calculate_asin_trajectory_summary(asin)
    assert summary["has_history"] is True
    assert summary["current_bsr"] == 800
    assert summary["momentum"] == "accelerating"
    assert summary["rank_delta_7d"] > 0
    assert summary["latest_reviews_count"] == 450
