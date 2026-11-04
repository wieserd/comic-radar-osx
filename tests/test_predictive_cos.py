"""
Unit tests for Predictive Market Analytics & COS Engine (engines/predictive_cos_engine.py)
"""
import pytest
from engines.predictive_cos_engine import (
    calculate_commercial_opportunity_score,
    simulate_production_scenarios,
    grade_score,
    DEFAULT_COS_WEIGHTS
)


def test_grade_score():
    assert grade_score(92.0) == "A"
    assert grade_score(78.5) == "B"
    assert grade_score(60.0) == "C"
    assert grade_score(45.0) == "D"
    assert grade_score(25.0) == "F"


def test_calculate_commercial_opportunity_score():
    res = calculate_commercial_opportunity_score(
        demand_score=85.0,
        genre_momentum_score=80.0,
        competitive_gap_score=75.0,
        monetization_score=70.0,
        sustainability_score=90.0
    )
    assert 70.0 <= res["cos_score"] <= 85.0
    assert res["grade"] in ["A", "B"]
    assert "verdict" in res
    assert "primary_strength" in res
    assert "factor_breakdown" in res

    # Verify all 5 dimensions exist and have weights
    breakdown = res["factor_breakdown"]
    assert len(breakdown) == 5
    assert "demand" in breakdown
    assert "genre_momentum" in breakdown

    # Provenance envelope check
    assert "_provenance" in res
    assert "cos_score" in res["_provenance"]
    assert res["_provenance"]["cos_score"]["provenance"]["data_type"] == "statistical_prediction"


def test_cos_with_custom_weights():
    # Heavily weight demand (0.8) and minor on others
    custom = {
        "demand": 0.80,
        "genre_momentum": 0.05,
        "competition": 0.05,
        "monetization": 0.05,
        "sustainability": 0.05
    }
    res = calculate_commercial_opportunity_score(
        demand_score=100.0,
        genre_momentum_score=20.0,
        competitive_gap_score=20.0,
        monetization_score=20.0,
        sustainability_score=20.0,
        custom_weights=custom
    )
    # 0.8 * 100 + 0.2 * 20 = 80 + 4 = 84
    assert res["cos_score"] >= 80.0


def test_simulate_production_scenarios():
    sim = simulate_production_scenarios(
        production_cost=3500.0,
        retail_price=16.99,
        print_unit_cost=4.20,
        expected_monthly_units=300,
        royalty_pct=0.70
    )
    assert sim["unit_net_margin"] > 5.0
    assert sim["breakeven_units"] > 0

    scenarios = sim["scenarios"]
    assert "conservative" in scenarios
    assert "expected" in scenarios
    assert "optimistic" in scenarios

    # Check monotonic progression: conservative < expected < optimistic
    assert scenarios["conservative"]["monthly_units"] < scenarios["expected"]["monthly_units"]
    assert scenarios["expected"]["monthly_units"] < scenarios["optimistic"]["monthly_units"]

    assert "_provenance" in sim
    assert "expected_12m_profit" in sim["_provenance"]
