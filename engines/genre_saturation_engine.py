"""
Comic Radar OS - Emerging Microgenre & Saturation Index Engine (genre_saturation_engine.py)
Implements Suite 09 (Priority 1) of the Comic Market Decision Intelligence System (CMDIS).

Distinguishes between a POPULAR genre and an UNDERSERVED genre:
- A popular genre has high aggregate volume but often catastrophic saturation (Red Ocean).
- An underserved genre has high sales velocity per title relative to sparse competitor supply (Blue Ocean).

Capabilities:
1. Genre Saturation Index (GSI) calculation.
2. Trend Lifecycle Stage detection (Emerging, Accelerating, Peaking, Decaying).
3. Opportunity Scoring ranking categories by commercial viability for new concept entry.
4. Layer A Data Provenance envelopes on all outputs.
"""

from typing import Any, Dict, List, Optional
from engines.provenance_model import (
    statistical_prediction_metric,
    editorial_assessment_metric,
    estimated_metric
)


def calculate_genre_saturation_index(
    active_competitors: int,
    median_monthly_sales_per_title: float,
    top10_market_share_pct: float = 50.0
) -> Dict[str, Any]:
    """
    Computes the Genre Saturation Index (GSI) on a scale of 0 to 100:
    - High active competition + low median velocity = High saturation (>75, Red Ocean).
    - Moderate active competition + high median velocity = Low saturation (<45, Underserved Blue Ocean).
    - Incorporates market concentration (top10_market_share_pct) reflecting monopolization by legacy IP.
    """
    safe_competitors = max(1, active_competitors)
    safe_velocity = max(10.0, median_monthly_sales_per_title)

    # Base saturation ratio: Competitor count scaled by velocity absorption capacity
    # e.g., 200 titles absorbing 500 units/mo each = healthy absorption;
    # 800 titles fighting over 60 units/mo = severe saturation.
    absorption_ratio = (safe_competitors / (safe_velocity * 0.8)) * 50.0

    # Market concentration penalty: If top 10 titles hold 75%+ of sales, entry barrier is higher
    concentration_factor = (top10_market_share_pct / 50.0)
    raw_gsi = absorption_ratio * concentration_factor

    # Normalize GSI to 0-100 range
    gsi = round(max(5.0, min(99.0, raw_gsi)), 1)

    if gsi >= 75.0:
        market_state = "Hyper-Saturated (Red Ocean)"
        strategic_verdict = "Severe publisher overcrowding. Requires top 1% artwork or existing built-in audience to gain visibility."
        viability_tier = "hazardous"
    elif gsi >= 50.0:
        market_state = "Competitive Equilibrium"
        strategic_verdict = "Standard competitive density. Requires sharp trope differentiation and distinct visual hook to rank."
        viability_tier = "balanced"
    elif gsi >= 25.0:
        market_state = "Underserved Opportunity (Blue Ocean)"
        strategic_verdict = "High reader appetite outstripping publisher output. Prime entry target for new imprint concept."
        viability_tier = "high_opportunity"
    else:
        market_state = "Unexplored Frontier / Micro-Niche"
        strategic_verdict = "Minimal competitor presence. Verify whether reader search intent is actively growing before large print runs."
        viability_tier = "speculative"

    return {
        "genre_saturation_index": gsi,
        "market_state": market_state,
        "viability_tier": viability_tier,
        "strategic_verdict": strategic_verdict,
        "active_competitors": safe_competitors,
        "median_monthly_sales_per_title": safe_velocity,
        "top10_market_share_pct": round(top10_market_share_pct, 1)
    }


def determine_trend_lifecycle(
    review_growth_rate_pct: float,
    rank_velocity_momentum: str = "stable",
    new_release_volume_delta_pct: float = 0.0
) -> Dict[str, str]:
    """
    Identifies the lifecycle stage of a genre or trope stack:
    - Emerging: Review acceleration high, competitor new releases still low (inflection point).
    - Accelerating: High review growth and expanding new title supply.
    - Peaking: New title supply floods market while review growth flattens.
    - Decaying: Negative review growth and retreating sales velocity.
    """
    if review_growth_rate_pct >= 25.0 and new_release_volume_delta_pct <= 15.0:
        return {
            "stage": "Emerging Microgenre",
            "code": "emerging",
            "description": "Reader search volume and review velocity are accelerating ahead of supply. Optimal window for early entrant dominance."
        }
    elif review_growth_rate_pct >= 15.0 and rank_velocity_momentum == "accelerating":
        return {
            "stage": "Accelerating Trend",
            "code": "accelerating",
            "description": "Strong mainstream expansion. High reader appetite and commercially validated sales trajectory."
        }
    elif review_growth_rate_pct <= 5.0 and new_release_volume_delta_pct >= 20.0:
        return {
            "stage": "Peaking / Late Cycle",
            "code": "peaking",
            "description": "Category saturation imminent. Publishers are flooding the niche while aggregate reader growth plateaus."
        }
    elif review_growth_rate_pct < 0.0 or rank_velocity_momentum == "decaying":
        return {
            "stage": "Decaying Interest",
            "code": "decaying",
            "description": "Reader attention is migrating to adjacent subgenres. New concept investments should be avoided."
        }
    else:
        return {
            "stage": "Mature Steady-State",
            "code": "mature",
            "description": "Predictable perennial sales volume with stable organic audience replacement."
        }


def evaluate_microgenre_opportunity(
    genre_name: str,
    active_competitors: int,
    median_monthly_sales: float,
    review_growth_rate_pct: float = 12.0,
    top10_market_share_pct: float = 50.0,
    rank_velocity_momentum: str = "stable"
) -> Dict[str, Any]:
    """
    Produces a complete analytical opportunity profile distinguishing
    sheer popularity from genuine commercial opportunity.
    """
    gsi_data = calculate_genre_saturation_index(
        active_competitors=active_competitors,
        median_monthly_sales_per_title=median_monthly_sales,
        top10_market_share_pct=top10_market_share_pct
    )
    lifecycle_data = determine_trend_lifecycle(
        review_growth_rate_pct=review_growth_rate_pct,
        rank_velocity_momentum=rank_velocity_momentum
    )

    # Opportunity Score (0 - 100):
    # Rewards high demand + low saturation + emerging/accelerating lifecycle
    saturation_score = (100.0 - gsi_data["genre_saturation_index"]) * 0.45
    velocity_score = min(100.0, (median_monthly_sales / 500.0) * 100.0) * 0.35
    lifecycle_bonus = 20.0 if lifecycle_data["code"] in ["emerging", "accelerating"] else 10.0

    opportunity_score = round(saturation_score + velocity_score + lifecycle_bonus, 1)

    provenance_pack = {
        "opportunity_score": statistical_prediction_metric(
            name="opportunity_score",
            value=opportunity_score,
            source="Genre Saturation & Opportunity Model",
            confidence_pct=89.0,
            notes="Composite metric weighting absorption capacity, competitor supply, and review momentum"
        ).to_dict(),
        "genre_saturation_index": estimated_metric(
            name="genre_saturation_index",
            value=gsi_data["genre_saturation_index"],
            source="Market Concentration & Saturation Index Formula",
            confidence_pct=92.0
        ).to_dict(),
        "trend_lifecycle_stage": editorial_assessment_metric(
            name="trend_lifecycle_stage",
            value=lifecycle_data["stage"],
            evaluator="Trend Lifecycle Classifier",
            confidence_pct=90.0
        ).to_dict()
    }

    return {
        "genre_name": genre_name,
        "opportunity_score": opportunity_score,
        "is_underserved": gsi_data["viability_tier"] in ["high_opportunity", "speculative"],
        "is_popular": median_monthly_sales >= 300.0,
        "saturation": gsi_data,
        "trend_lifecycle": lifecycle_data,
        "_provenance": provenance_pack
    }
