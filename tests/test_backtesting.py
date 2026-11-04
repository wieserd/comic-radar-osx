"""
Unit tests for Model Validation & Backtesting Harness (engines/backtesting_harness.py)
"""
import pytest
import uuid
from datetime import datetime, timezone, timedelta
from engines.backtesting_harness import (
    calculate_mape,
    evaluate_backtest_window,
    calibrate_cos_weights
)
from db.db_historical_warehouse import (
    init_historical_warehouse_tables,
    record_bsr_snapshot
)


@pytest.fixture(autouse=True)
def setup_db():
    init_historical_warehouse_tables()


def test_calculate_mape():
    # Identical predictions should have 0% error
    assert calculate_mape([100.0, 200.0], [100.0, 200.0]) == 0.0

    # 10% discrepancy: actual 100, predicted 90 -> 10% MAPE
    assert calculate_mape([100.0], [90.0]) == 10.0

    # Empty inputs
    assert calculate_mape([], []) == 0.0


def test_evaluate_backtest_window_insufficient_history():
    asin = f"TESTNOBSR_{uuid.uuid4().hex[:6].upper()}"
    res = evaluate_backtest_window(asin, lookback_days=30)
    assert res["status"] == "insufficient_history"


def test_evaluate_backtest_window_success():
    asin = f"TESTBTEST_{uuid.uuid4().hex[:6].upper()}"
    now = datetime.now(timezone.utc)

    # Record 4 chronological snapshots
    for i, rank in enumerate([3500, 3200, 2800, 2500]):
        t = (now - timedelta(days=20 - (i * 5))).isoformat()
        record_bsr_snapshot(asin, rank, captured_at=t)

    res = evaluate_backtest_window(asin, lookback_days=30)
    assert res["status"] == "success"
    assert res["snapshots_evaluated"] >= 4
    assert res["mape_pct"] >= 0.0
    assert "model_health_status" in res
    assert "_provenance" in res


def test_calibrate_cos_weights_insufficient_data():
    res = calibrate_cos_weights([{"demand": 80.0, "actual_sales": 200.0}])
    assert res["status"] == "insufficient_data"
    assert res["calibrated_weights"]["demand"] == 0.25


def test_calibrate_cos_weights_successful_calibration():
    # 6 empirical case studies where demand and monetization correlate heavily with sales
    samples = [
        {"demand": 90.0, "genre_momentum": 70.0, "competition": 50.0, "monetization": 85.0, "sustainability": 80.0, "actual_sales": 950.0},
        {"demand": 80.0, "genre_momentum": 65.0, "competition": 55.0, "monetization": 75.0, "sustainability": 70.0, "actual_sales": 750.0},
        {"demand": 60.0, "genre_momentum": 50.0, "competition": 60.0, "monetization": 60.0, "sustainability": 60.0, "actual_sales": 400.0},
        {"demand": 40.0, "genre_momentum": 40.0, "competition": 70.0, "monetization": 50.0, "sustainability": 50.0, "actual_sales": 220.0},
        {"demand": 30.0, "genre_momentum": 35.0, "competition": 80.0, "monetization": 45.0, "sustainability": 40.0, "actual_sales": 150.0},
        {"demand": 95.0, "genre_momentum": 85.0, "competition": 40.0, "monetization": 90.0, "sustainability": 85.0, "actual_sales": 1100.0}
    ]
    res = calibrate_cos_weights(samples, target_metric_key="actual_sales")
    assert res["status"] == "calibrated"
    assert res["samples"] == 6

    weights = res["calibrated_weights"]
    # Total of calibrated weights must sum to exactly 1.0 (with slight float tolerance)
    assert abs(sum(weights.values()) - 1.0) < 0.005
    assert weights["demand"] > 0.15
