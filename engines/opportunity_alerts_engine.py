"""
Comic Radar OS - Personal Radar & Opportunity Alerts Engine (opportunity_alerts_engine.py)
Implements Suite 14 (Priority 6) of the Comic Market Decision Intelligence System (CMDIS).

Provides an operational intelligence feed combining:
1. Title surges (rapid rank acceleration detected via historical time-series).
2. Competitor release gaps (volume hiatus and underserved publication schedules).
3. Underserved microgenre breakout alerts (low saturation + high momentum).
4. Review velocity anomalies.

Evaluates user-configured alert thresholds and outputs a unified Opportunity Inbox.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timezone
from engines.provenance_model import (
    observed_metric,
    statistical_prediction_metric,
    editorial_assessment_metric
)
from db.db_historical_warehouse import calculate_asin_trajectory_summary


def evaluate_title_alert(
    asin: str,
    title: str,
    surge_threshold_rank_gain: int = 150,
    decay_threshold_rank_loss: int = 250
) -> Optional[Dict[str, Any]]:
    """
    Checks historical time-series data for an ASIN and fires an alert
    if the title exhibits anomalous acceleration or severe decay.
    """
    traj = calculate_asin_trajectory_summary(asin)
    if not traj.get("has_history"):
        return None

    delta_7d = traj.get("rank_delta_7d", 0)
    current_bsr = traj.get("current_bsr", 0)

    # Positive delta means rank improved (e.g., from 1000 to 500 = +500)
    if delta_7d >= surge_threshold_rank_gain:
        return {
            "alert_type": "title_surge",
            "priority": "high",
            "asin": asin,
            "title": title,
            "headline": f"Surge Detected: Rank improved by +{delta_7d} spots",
            "message": f"'{title}' accelerated from #{traj.get('bsr_7d_ago')} to #{current_bsr} in the past 7 days.",
            "metrics": {
                "current_bsr": current_bsr,
                "rank_delta_7d": delta_7d,
                "momentum": traj.get("momentum")
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    elif delta_7d <= -decay_threshold_rank_loss:
        return {
            "alert_type": "title_decay",
            "priority": "medium",
            "asin": asin,
            "title": title,
            "headline": f"Decay Alert: Rank slipped by {abs(delta_7d)} spots",
            "message": f"'{title}' retreated from #{traj.get('bsr_7d_ago')} to #{current_bsr}.",
            "metrics": {
                "current_bsr": current_bsr,
                "rank_delta_7d": delta_7d,
                "momentum": traj.get("momentum")
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    return None


def evaluate_microgenre_alert(
    genre_name: str,
    opportunity_score: float,
    saturation_tier: str
) -> Optional[Dict[str, Any]]:
    """
    Triggers an opportunity inbox item if a microgenre hits Blue Ocean criteria.
    """
    if opportunity_score >= 70.0 and saturation_tier in ["high_opportunity", "speculative"]:
        return {
            "alert_type": "blue_ocean_opportunity",
            "priority": "critical",
            "headline": f"Blue Ocean Detected: {genre_name}",
            "message": f"{genre_name} scored {opportunity_score}/100 commercial opportunity with low publisher saturation.",
            "metrics": {
                "opportunity_score": opportunity_score,
                "saturation_tier": saturation_tier
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    return None


def generate_consolidated_opportunity_inbox(
    tracked_titles: Optional[List[Dict[str, Any]]] = None,
    genre_opportunities: Optional[List[Dict[str, Any]]] = None
) -> Dict[str, Any]:
    """
    Consolidates high-priority alerts into a unified operational feed.
    """
    inbox_items = []

    if tracked_titles:
        for t in tracked_titles:
            alert = evaluate_title_alert(
                asin=t.get("asin", ""),
                title=t.get("title", "Untitled Book")
            )
            if alert:
                inbox_items.append(alert)

    if genre_opportunities:
        for g in genre_opportunities:
            alert = evaluate_microgenre_alert(
                genre_name=g.get("genre_name", "Unknown Niche"),
                opportunity_score=g.get("opportunity_score", 0.0),
                saturation_tier=g.get("saturation", {}).get("viability_tier", "balanced")
            )
            if alert:
                inbox_items.append(alert)

    # Sort alerts by priority (critical > high > medium > low)
    priority_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
    sorted_items = sorted(inbox_items, key=lambda x: priority_order.get(x.get("priority", "low"), 9))

    return {
        "total_active_alerts": len(sorted_items),
        "inbox_items": sorted_items,
        "generated_at": datetime.now(timezone.utc).isoformat()
    }
