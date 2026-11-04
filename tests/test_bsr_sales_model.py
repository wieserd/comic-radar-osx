"""
Unit tests for engines/bsr_sales_model.py.
Verifies mathematical monotonicity, empirical boundary conditions,
confidence intervals, and category weighting.
"""
import pytest
from engines.bsr_sales_model import (
    interpolate_log_log_units,
    calculate_empirical_sales_velocity,
    estimate_daily_sales,
    compute_confidence_score,
    determine_velocity_tier,
    EMPIRICAL_ANCHORS
)

def test_anchor_points_accuracy():
    """Verify that exact anchor ranks return close to their defined benchmark units."""
    for rank, expected_units in EMPIRICAL_ANCHORS:
        val = interpolate_log_log_units(rank)
        assert pytest.approx(val, rel=1e-3) == expected_units

def test_monotonicity():
    """Verify that sales strictly decrease as BSR rank number increases."""
    test_ranks = [1, 2, 5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000]
    previous_units = float("inf")
    
    for r in test_ranks:
        units = interpolate_log_log_units(r)
        assert units < previous_units, f"Monotonicity failed at rank {r}: {units} not < {previous_units}"
        previous_units = units

def test_confidence_interval_bounds():
    """Verify that min_daily_units <= est_daily_units <= max_daily_units."""
    test_ranks = [10, 50, 350, 1200, 15000, 85000, 300000]
    for r in test_ranks:
        res = calculate_empirical_sales_velocity(r)
        assert res["min_daily_units"] <= res["est_daily_units"]
        assert res["est_daily_units"] <= res["max_daily_units"]
        assert 0 <= res["confidence_pct"] <= 100
        assert "units/day" in res["confidence_label"]
        assert len(res["velocity_tier"]) > 0
        assert len(res["action_directive"]) > 0

def test_category_weighting():
    """Verify that manga has higher peak velocity than kindle or strips for identical rank."""
    rank = 100
    manga_res = calculate_empirical_sales_velocity(rank, category_key="manga")
    comics_res = calculate_empirical_sales_velocity(rank, category_key="comics_main")
    kindle_res = calculate_empirical_sales_velocity(rank, category_key="kindle_comics")

    assert manga_res["est_daily_units"] > comics_res["est_daily_units"]
    assert comics_res["est_daily_units"] > kindle_res["est_daily_units"]

def test_confidence_scoring_corroboration():
    """Verify that reviews increase confidence and zero reviews reduce confidence."""
    rank = 2000
    conf_with_reviews = compute_confidence_score(rank, reviews_count=450)
    conf_no_reviews = compute_confidence_score(rank, reviews_count=0)
    assert conf_with_reviews > conf_no_reviews

def test_estimate_daily_sales_backward_compatibility():
    """Verify that scalar estimate_daily_sales returns an integer and behaves sensibly."""
    assert estimate_daily_sales(0) == 0
    assert estimate_daily_sales(-10) == 0
    assert estimate_daily_sales(1) >= 3000
    assert estimate_daily_sales(100) >= 150
    assert estimate_daily_sales(1000) >= 40
    assert estimate_daily_sales(10000) >= 6
    assert estimate_daily_sales(100000) >= 1
    assert isinstance(estimate_daily_sales(500), int)

def test_velocity_tiers():
    """Verify that velocity tiers assign appropriate operational directives."""
    t1_tier, t1_dir = determine_velocity_tier(150.0)
    assert "Tier 1" in t1_tier
    assert "bulk offset" in t1_dir.lower()

    t3_tier, t3_dir = determine_velocity_tier(12.0)
    assert "Tier 3" in t3_tier
    assert "print-on-demand" in t3_dir.lower()
