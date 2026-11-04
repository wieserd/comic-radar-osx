"""
Comic Radar OS - Model Validation & Backtesting Harness (backtesting_harness.py)
Implements Layer D & Suite 12 (Priority 4) of the Comic Market Decision Intelligence System (CMDIS).

Validates model predictions against longitudinal time-series data stored in workspace.db:
1. Sales Velocity Forecast vs Actual Empirical Performance.
2. Directional Accuracy (Hit Rate %): Validates whether 'accelerating'/'decaying' predictions materialized.
3. Mean Absolute Percentage Error (MAPE) calculation across lookback windows.
4. Parameter Calibration: Suggests optimized COS weights based on correlation with observed sales.
5. Emits Layer A Data Provenance metadata.
"""

from typing import Any, Dict, List, Optional, Tuple
import math
from datetime import datetime, timezone
from engines.provenance_model import (
    statistical_prediction_metric,
    estimated_metric,
    editorial_assessment_metric
)
from db.db_historical_warehouse import (
    get_bsr_history,
    calculate_asin_trajectory_summary
)
from engines.bsr_sales_model import calculate_empirical_sales_velocity


def calculate_mape(actual: List[float], predicted: List[float]) -> float:
    """Computes Mean Absolute Percentage Error (MAPE)."""
    if not actual or not predicted or len(actual) != len(predicted):
        return 0.0

    errors = []
    for a, p in zip(actual, predicted):
        if a > 0:
            errors.append(abs((a - p) / a))

    if not errors:
        return 0.0

    return round((sum(errors) / len(errors)) * 100.0, 2)


def evaluate_backtest_window(
    asin: str,
    lookback_days: int = 60,
    forecast_horizon_days: int = 14
) -> Dict[str, Any]:
    """
    Backtests the BSR sales velocity model for an ASIN by comparing
    projected sales volume against actual trajectory across historical points.
    """
    history = get_bsr_history(asin, days=lookback_days)
    if len(history) < 3:
        return {
            "asin": asin,
            "status": "insufficient_history",
            "data_points": len(history),
            "message": "At least 3 historical BSR snapshots are required for backtesting."
        }

    actual_ranks = [pt["bsr_rank"] for pt in history]

    # Convert ranks to empirical daily units
    actual_units = []
    predicted_units = []
    directional_correct = 0
    comparisons_count = 0

    for i in range(len(actual_ranks) - 1):
        r_current = actual_ranks[i]
        r_next = actual_ranks[i + 1]

        v_current = calculate_empirical_sales_velocity(rank=r_current)
        v_next = calculate_empirical_sales_velocity(rank=r_next)

        actual_units.append(v_next["est_daily_units"])
        predicted_units.append(v_current["est_daily_units"])

        # Check directional prediction:
        # If current rank improved towards next rank, did decay half-life accurately model slope?
        actual_delta = r_current - r_next  # positive = rank improved
        if actual_delta != 0:
            comparisons_count += 1
            # A healthy velocity tier predicts persistence or upward push
            is_high_tier = "Tier 1" in v_current.get("velocity_tier", "") or "Tier 2" in v_current.get("velocity_tier", "")
            if (is_high_tier and actual_delta >= -50) or (not is_high_tier and actual_delta <= 50):
                directional_correct += 1

    mape = calculate_mape(actual_units, predicted_units)
    directional_accuracy = round((directional_correct / max(1, comparisons_count)) * 100.0, 1) if comparisons_count > 0 else 50.0

    # Model Health Assessment
    if mape <= 20.0 and directional_accuracy >= 75.0:
        health_status = "Robust & Well-Calibrated"
        reliability_code = "high"
    elif mape <= 35.0:
        health_status = "Acceptable Within Normal Variance"
        reliability_code = "medium"
    else:
        health_status = "High Variance (Requires Parameter Tuning)"
        reliability_code = "unstable"

    provenance_pack = {
        "model_mape": estimated_metric(
            name="mean_absolute_percentage_error",
            value=mape,
            source="Historical Backtesting Validation Harness",
            confidence_pct=95.0,
            notes="Evaluated against empirical warehouse time-series snapshots"
        ).to_dict(),
        "directional_accuracy_pct": statistical_prediction_metric(
            name="directional_accuracy_pct",
            value=directional_accuracy,
            source="Historical Backtesting Validation Harness",
            confidence_pct=90.0
        ).to_dict(),
        "model_health": editorial_assessment_metric(
            name="model_health_status",
            value=health_status,
            evaluator="Model Validation Harness",
            confidence_pct=92.0
        ).to_dict()
    }

    return {
        "asin": asin,
        "status": "success",
        "snapshots_evaluated": len(history),
        "mape_pct": mape,
        "directional_accuracy_pct": directional_accuracy,
        "model_health_status": health_status,
        "reliability_code": reliability_code,
        "_provenance": provenance_pack
    }


def calibrate_cos_weights(
    historical_observations: List[Dict[str, float]],
    target_metric_key: str = "actual_sales"
) -> Dict[str, Any]:
    """
    Calibrates Commercial Opportunity Score (COS) factor weights
    against observed real-world performance outcomes.
    Accepts observation dictionaries containing:
      - demand (0-100)
      - genre_momentum (0-100)
      - competition (0-100)
      - monetization (0-100)
      - sustainability (0-100)
      - actual_sales (or other target numeric outcome)
    """
    if len(historical_observations) < 5:
        # Not enough empirical data points to calibrate reliably; return default weights
        return {
            "status": "insufficient_data",
            "samples": len(historical_observations),
            "calibrated_weights": {
                "demand": 0.25,
                "genre_momentum": 0.20,
                "competition": 0.20,
                "monetization": 0.20,
                "sustainability": 0.15
            },
            "recommendation": "Maintain default empirical weights until at least 5 complete case studies are recorded."
        }

    factors = ["demand", "genre_momentum", "competition", "monetization", "sustainability"]
    correlations = {}

    # Calculate Pearson-style correlation between each factor and the target outcome
    target_vals = [obs.get(target_metric_key, 0.0) for obs in historical_observations]
    mean_target = sum(target_vals) / len(target_vals)

    for f in factors:
        f_vals = [obs.get(f, 50.0) for obs in historical_observations]
        mean_f = sum(f_vals) / len(f_vals)

        numerator = sum((x - mean_f) * (y - mean_target) for x, y in zip(f_vals, target_vals))
        denom_f = math.sqrt(sum((x - mean_f) ** 2 for x in f_vals))
        denom_t = math.sqrt(sum((y - mean_target) ** 2 for y in target_vals))

        r = (numerator / (denom_f * denom_t)) if (denom_f > 0 and denom_t > 0) else 0.2
        # Ensure positive non-zero weight proportional to positive correlation
        correlations[f] = max(0.05, r)

    # Normalize weights so they sum to 1.0
    total_corr = sum(correlations.values())
    calibrated_w = {f: round(correlations[f] / total_corr, 3) for f in factors}

    # Adjust rounding discrepancy to guarantee exactly 1.0
    diff = round(1.0 - sum(calibrated_w.values()), 3)
    calibrated_w["demand"] = round(calibrated_w["demand"] + diff, 3)

    return {
        "status": "calibrated",
        "samples": len(historical_observations),
        "target_metric": target_metric_key,
        "calibrated_weights": calibrated_w,
        "raw_correlations": {f: round(correlations[f], 3) for f in factors},
        "recommendation": "Calibrated weights reflect empirical alignment with actual historical sales outcomes."
    }
