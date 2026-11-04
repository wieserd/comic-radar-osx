"""
Unit tests for Series Performance & Volume-to-Volume Decay Engine (engines/series_decay_engine.py)
"""
import pytest
from engines.series_decay_engine import (
    assess_retention_tier,
    analyze_series_decay_from_volumes
)


def test_assess_retention_tier():
    t1 = assess_retention_tier(0.92)
    assert t1["status"] == "exceptional"

    t2 = assess_retention_tier(0.72)
    assert t2["status"] == "healthy"

    t3 = assess_retention_tier(0.52)
    assert t3["status"] == "moderate"

    t4 = assess_retention_tier(0.35)
    assert t4["status"] == "severe"


def test_series_decay_healthy_series():
    # Simulate a healthy 3-volume manga/comic series
    volumes = [
        {"volume_number": 1, "bsr_rank": 1500, "price": 12.99, "reviews_count": 850, "rating": 4.8},
        {"volume_number": 2, "bsr_rank": 2200, "price": 12.99, "reviews_count": 420, "rating": 4.7},
        {"volume_number": 3, "bsr_rank": 2800, "price": 12.99, "reviews_count": 290, "rating": 4.9}
    ]

    report = analyze_series_decay_from_volumes(volumes, series_title="Echoes of Solitude")
    assert report["volume_count"] == 3
    assert report["vol1_to_vol2_retention_pct"] > 50.0
    assert report["cumulative_retention_pct"] > 0.0
    assert len(report["step_retentions"]) == 2
    assert "_provenance" in report
    assert "vol1_to_vol2_retention" in report["_provenance"]


def test_series_decay_leaky_bucket():
    # Simulate a series with high acquisition (Vol 1 BSR 500) but catastrophic drop-off (Vol 2 BSR 85,000)
    volumes = [
        {"volume_number": 1, "bsr_rank": 500, "price": 9.99},
        {"volume_number": 2, "bsr_rank": 85000, "price": 9.99}
    ]

    report = analyze_series_decay_from_volumes(volumes, series_title="Hyped Debut")
    assert report["volume_count"] == 2
    assert report["retention_status"] == "severe"
    assert "Severe Series Decay" in report["retention_tier"]


def test_series_decay_empty_list():
    report = analyze_series_decay_from_volumes([], series_title="Empty")
    assert report["volume_count"] == 0
    assert "error" in report
