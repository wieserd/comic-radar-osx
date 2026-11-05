"""
Unit and Integration Tests for Sprint 2 Operational Validation & Empirical Ground Truth
tests/test_sprint2_benchmarks.py

Validates:
1. BSR Sales Model vs Circana (NPD BookScan) & Diamond Comic Distributors ground truth
2. Sentiment Classification & Negation Handling on 300 labeled reviews (F1 >= 0.85, Negation >= 90%)
3. Commercial Opportunity Score (COS) Historical Backtest on Breakout vs Stagnant cohorts
4. Statistical Coverage Probability of Predictive Confidence Intervals
5. Full Consolidated Operational Validation Execution
"""

import pytest

from engines.ground_truth_benchmarks import (
    benchmark_bsr_against_industry_ground_truth,
    benchmark_sentiment_and_complaint_ground_truth,
    backtest_cos_on_historical_cohorts,
    calibrate_confidence_interval_coverage,
    run_full_sprint2_operational_validation_suite
)


def test_bsr_industry_ground_truth_alignment():
    audit = benchmark_bsr_against_industry_ground_truth()
    assert audit["status"] == "success"
    assert audit["anchors_tested"] == 12
    # The continuous log-log model is tightly calibrated to industry anchors
    assert audit["mape_pct"] <= 5.0
    assert audit["is_calibrated"] is True
    assert "Circana" in audit["verdict"]


def test_sentiment_and_complaint_ground_truth():
    audit = benchmark_sentiment_and_complaint_ground_truth()
    assert audit["status"] == "success"
    assert audit["total_reviews_tested"] >= 250
    assert audit["precision"] >= 0.85
    assert audit["recall"] >= 0.85
    assert audit["f1_score"] >= 0.85
    # Negation handling must successfully reject at least 90% of negated phrases
    assert audit["negation_rejection_rate_pct"] >= 90.0
    assert audit["false_positives"] < 15


def test_cos_historical_cohort_separation():
    audit = backtest_cos_on_historical_cohorts()
    assert audit["status"] == "success"
    assert audit["cohorts_tested"] == 30
    assert audit["mean_breakout_cos"] >= 80.0
    assert audit["mean_stagnant_cos"] <= 45.0
    assert audit["separation_delta"] >= 35.0
    assert audit["is_model_discriminative"] is True
    assert audit["calibrated_weights"] is not None


def test_confidence_interval_coverage():
    audit = calibrate_confidence_interval_coverage()
    assert audit["status"] == "success"
    assert audit["evaluations_count"] == 400
    # 80% corridor must achieve 78-90% coverage
    assert 78.0 <= audit["nominal_80_coverage_pct"] <= 90.0
    # 90% corridor must achieve 88-98% coverage
    assert 88.0 <= audit["nominal_90_coverage_pct"] <= 98.0
    assert audit["is_statistically_calibrated"] is True


def test_full_sprint2_operational_validation_suite():
    res = run_full_sprint2_operational_validation_suite()
    assert res["status"] == "success"
    assert res["all_empirical_benchmarks_passed"] is True
