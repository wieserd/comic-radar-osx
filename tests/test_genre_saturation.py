"""
Unit tests for Genre Saturation & Emerging Microgenre Engine (engines/genre_saturation_engine.py)
"""
import pytest
from engines.genre_saturation_engine import (
    calculate_genre_saturation_index,
    determine_trend_lifecycle,
    evaluate_microgenre_opportunity
)


def test_saturation_index_red_vs_blue_ocean():
    # Red Ocean: 1,200 active competitors fighting for 80 units/mo median
    red = calculate_genre_saturation_index(
        active_competitors=1200,
        median_monthly_sales_per_title=80.0,
        top10_market_share_pct=70.0
    )
    assert red["genre_saturation_index"] > 70.0
    assert red["viability_tier"] == "hazardous"

    # Blue Ocean: 60 active competitors, 450 units/mo median
    blue = calculate_genre_saturation_index(
        active_competitors=60,
        median_monthly_sales_per_title=450.0,
        top10_market_share_pct=35.0
    )
    assert blue["genre_saturation_index"] < 45.0
    assert blue["viability_tier"] in ["high_opportunity", "speculative"]


def test_trend_lifecycle_stages():
    # Emerging
    stage_em = determine_trend_lifecycle(review_growth_rate_pct=35.0, new_release_volume_delta_pct=10.0)
    assert stage_em["code"] == "emerging"

    # Accelerating
    stage_acc = determine_trend_lifecycle(review_growth_rate_pct=20.0, rank_velocity_momentum="accelerating")
    assert stage_acc["code"] == "accelerating"

    # Peaking
    stage_peak = determine_trend_lifecycle(review_growth_rate_pct=2.0, new_release_volume_delta_pct=25.0)
    assert stage_peak["code"] == "peaking"

    # Decaying
    stage_dec = determine_trend_lifecycle(review_growth_rate_pct=-10.0, rank_velocity_momentum="decaying")
    assert stage_dec["code"] == "decaying"


def test_popular_vs_underserved_evaluation():
    # Underserved Niche (Cozy Fantasy Graphic Novel): 50 competitors, 350 monthly sales, accelerating
    res = evaluate_microgenre_opportunity(
        genre_name="Cozy Fantasy GN",
        active_competitors=50,
        median_monthly_sales=350.0,
        review_growth_rate_pct=30.0,
        rank_velocity_momentum="accelerating"
    )
    assert res["opportunity_score"] > 65.0
    assert res["is_underserved"] is True
    assert res["is_popular"] is True
    assert "_provenance" in res
