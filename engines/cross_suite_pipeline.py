"""
Comic Radar OS - Cross-Suite Consolidated Intelligence Pipeline (cross_suite_pipeline.py)
Implements Layer D & Phase 4 of the Comic Market Decision Intelligence System (CMDIS).

Orchestrates automated data flow across all suites:
  Market Radar (05/09)
    -> Trope Dictionary & Search Intent (03)
    -> Reader Psychology & Complaint Taxonomy (11)
    -> Comic Hierarchy & Comps Retention (10)
    -> Imprint Studio / Series Bible (02)
    -> Predictive Economics & Financial Scenarios (07/12)

Produces unified Executive Comic Opportunity Briefs in structured JSON and Markdown.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timezone

from engines.provenance_model import (
    DataProvenanceEnvelope,
    ProvenancedMetric,
    statistical_prediction_metric,
    estimated_metric,
    editorial_assessment_metric,
    observed_metric
)
from engines.genre_saturation_engine import evaluate_microgenre_opportunity
from engines.reader_complaint_engine import classify_reader_complaints
from engines.series_decay_engine import analyze_series_decay_from_volumes
from engines.predictive_cos_engine import (
    calculate_commercial_opportunity_score,
    simulate_production_scenarios
)


def synthesize_executive_opportunity_report(concept_input: Dict[str, Any]) -> Dict[str, Any]:
    """
    Synthesizes a unified, multi-dimensional Executive Comic Opportunity Report
    by connecting market radar, trope mechanics, audience friction, series retention,
    and predictive financial scenarios into an actionable single-pane brief.
    """
    title = concept_input.get("title", "Untitled Project").strip()
    primary_genre = concept_input.get("primary_genre", "Comics & Graphic Novels").strip()
    synopsis = concept_input.get("synopsis", "").strip()

    # 1. Market Saturation & Blue Ocean Analysis (Suite 09)
    active_competitors = int(concept_input.get("active_competitors", 85))
    median_sales = float(concept_input.get("median_monthly_sales", 320.0))
    review_growth = float(concept_input.get("review_growth_rate_pct", 18.0))
    momentum = concept_input.get("rank_velocity_momentum", "accelerating")

    market_eval = evaluate_microgenre_opportunity(
        genre_name=primary_genre,
        active_competitors=active_competitors,
        median_monthly_sales=median_sales,
        review_growth_rate_pct=review_growth,
        rank_velocity_momentum=momentum
    )

    # 2. Audience Complaint Diagnostics & Pitfall Remediation (Suite 11)
    sample_reviews = concept_input.get("comp_reader_reviews", [])
    if not sample_reviews:
        # Provide baseline genre friction signals if no custom reviews provided
        sample_reviews = [
            "Good art but the pacing drags in the middle.",
            "I loved the concept but the protagonist felt passive at key moments."
        ]
    complaint_eval = classify_reader_complaints(sample_reviews)

    # 3. Series Funnel & Volume Decay Benchmarking (Suite 10)
    comp_volumes = concept_input.get("comp_volumes", [])
    if not comp_volumes:
        # Default 3-volume benchmark calibrated to the genre
        comp_volumes = [
            {"volume_number": 1, "bsr_rank": 1800, "price": 14.99, "reviews_count": 650},
            {"volume_number": 2, "bsr_rank": 2600, "price": 14.99, "reviews_count": 310},
            {"volume_number": 3, "bsr_rank": 3400, "price": 14.99, "reviews_count": 210}
        ]
    decay_eval = analyze_series_decay_from_volumes(comp_volumes, series_title=f"{title} (Comp Model)")

    # 4. Dimension Scores for Commercial Opportunity Score (COS)
    # Demand Score D: based on median sales velocity and review momentum
    demand_score = min(100.0, (median_sales / 400.0) * 100.0)

    # Genre Momentum G: based on review growth rate and lifecycle stage
    momentum_bonus = 20.0 if market_eval["trend_lifecycle"]["code"] in ["emerging", "accelerating"] else 10.0
    genre_momentum_score = min(100.0, (review_growth * 2.5) + momentum_bonus)

    # Competitive Gap C: Blue Ocean Headroom (100 - GSI)
    competitive_gap_score = max(5.0, 100.0 - market_eval["saturation"]["genre_saturation_index"])

    # Monetization Score M: based on retail price and unit profit margins
    retail_price = float(concept_input.get("retail_price", 14.99))
    print_cost = float(concept_input.get("print_unit_cost", 3.85))
    unit_margin = (retail_price * 0.70) - print_cost
    monetization_score = min(100.0, max(10.0, (unit_margin / 8.0) * 100.0))

    # Sustainability Score T: based on retention floor and lack of reader friction
    retention_ratio = decay_eval["vol1_to_vol2_retention_pct"]
    friction_penalty = complaint_eval["overall_reader_friction_index"] * 0.3
    sustainability_score = max(10.0, min(100.0, retention_ratio - friction_penalty))

    cos_result = calculate_commercial_opportunity_score(
        demand_score=demand_score,
        genre_momentum_score=genre_momentum_score,
        competitive_gap_score=competitive_gap_score,
        monetization_score=monetization_score,
        sustainability_score=sustainability_score
    )

    # 5. Financial Scenario Simulator (Suite 07/12)
    production_budget = float(concept_input.get("production_budget", 4500.0))
    expected_units = int(decay_eval.get("total_series_monthly_units", 300) / max(1, len(comp_volumes)))

    scenarios = simulate_production_scenarios(
        production_cost=production_budget,
        retail_price=retail_price,
        print_unit_cost=print_cost,
        expected_monthly_units=expected_units,
        royalty_pct=float(concept_input.get("royalty_pct", 0.70))
    )

    # Provenance Envelope construction
    provenance_pack = {
        "report_generated_at": observed_metric(
            name="generated_at",
            value=datetime.now(timezone.utc).isoformat(),
            source="Consolidated Decision Intelligence Pipeline"
        ).to_dict(),
        "overall_opportunity": cos_result["_provenance"]["cos_score"],
        "market_state": market_eval["_provenance"]["genre_saturation_index"],
        "retention_model": decay_eval["_provenance"]["vol1_to_vol2_retention"]
    }

    return {
        "title": title,
        "primary_genre": primary_genre,
        "synopsis": synopsis,
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "commercial_opportunity_score": cos_result,
        "market_saturation": market_eval,
        "audience_complaint_diagnostics": complaint_eval,
        "series_decay_benchmark": decay_eval,
        "financial_scenarios": scenarios,
        "_provenance": provenance_pack
    }


def export_executive_brief_markdown(report: Dict[str, Any]) -> str:
    """
    Renders an Executive Opportunity Report into publication-ready Markdown format.
    """
    title = report.get("title", "Comic Concept")
    genre = report.get("primary_genre", "Comics")
    cos = report.get("commercial_opportunity_score", {})
    market = report.get("market_saturation", {})
    complaints = report.get("audience_complaint_diagnostics", {})
    decay = report.get("series_decay_benchmark", {})
    fin = report.get("financial_scenarios", {})

    md = []
    md.append(f"# Executive Comic Market Opportunity Brief: {title}")
    md.append(f"**Primary Genre / Category**: {genre} | **Generated**: {report.get('generated_at', '')[:10]}\n")
    md.append("---")

    # 1. Executive Summary & Verdict
    md.append("## 1. Commercial Opportunity Score (COS)")
    md.append(f"- **COS Score**: **{cos.get('cos_score', 0)} / 100** (Grade: **{cos.get('grade', 'N/A')}**)")
    md.append(f"- **Verdict**: {cos.get('verdict', 'N/A')}")
    md.append(f"- **Core Strategic Recommendation**: {cos.get('recommendation', 'N/A')}")
    md.append(f"- **Primary Strength**: {cos.get('primary_strength', 'N/A')}")
    md.append(f"- **Primary Risk / Vulnerability**: {cos.get('primary_vulnerability', 'N/A')}\n")

    # COS Factor Breakdown Table
    md.append("| Dimension | Factor Score | Contribution | Institutional Grade |")
    md.append("| :--- | :--- | :--- | :--- |")
    for key, f in cos.get("factor_breakdown", {}).items():
        md.append(f"| {f.get('label', key)} | {f.get('score', 0)} / 100 | +{f.get('points_contributed', 0)} pts | Grade {f.get('grade', 'N/A')} |")
    md.append("")

    # 2. Market Saturation & Blue Ocean Dynamics
    sat = market.get("saturation", {})
    lifecycle = market.get("trend_lifecycle", {})
    md.append("## 2. Market Saturation & Category Lifecycle")
    md.append(f"- **Market State**: **{sat.get('market_state', 'N/A')}**")
    md.append(f"- **Genre Saturation Index (GSI)**: {sat.get('genre_saturation_index', 0)} / 100")
    md.append(f"- **Active Competitors**: {sat.get('active_competitors', 0)} titles")
    md.append(f"- **Median Monthly Sales / Title**: {sat.get('median_monthly_sales_per_title', 0)} units")
    md.append(f"- **Trend Lifecycle Stage**: **{lifecycle.get('stage', 'N/A')}**")
    md.append(f"- **Lifecycle Analysis**: {lifecycle.get('description', 'N/A')}\n")

    # 3. Audience Diagnostics & Remediation Plan
    md.append("## 3. Reader Psychology & Friction Remediation")
    md.append(f"- **Primary Reader Friction Bottleneck**: **{complaints.get('primary_bottleneck', 'None')}**")
    md.append(f"- **Overall Reader Friction Index**: {complaints.get('overall_reader_friction_index', 0)} / 100\n")
    md.append("### Remediation Directives (What to solve before Volume 1 release):")
    remedies = complaints.get("actionable_editorial_remedies", [])
    if remedies:
        for r in remedies:
            md.append(f"- **{r.get('category')}** (Severity {r.get('severity')}): {r.get('remedy')}")
    else:
        md.append("- No critical friction bottlenecks detected in initial feedback corpus.")
    md.append("")

    # 4. Series Decay & Retention Benchmarks
    md.append("## 4. Series Retention & Volume Decay Benchmarks")
    md.append(f"- **Retention Tier**: **{decay.get('retention_tier', 'N/A')}**")
    md.append(f"- **Vol 1 -> Vol 2 Retention**: **{decay.get('vol1_to_vol2_retention_pct', 0)}%**")
    md.append(f"- **Cumulative Series Retention**: {decay.get('cumulative_retention_pct', 0)}%")
    md.append(f"- **Core Backlist Stabilization Floor**: {decay.get('backlist_stabilization_floor_pct', 0)}%")
    md.append(f"- **Publishing Cadence Directive**: {decay.get('publishing_recommendation', 'N/A')}\n")

    # 5. Financial Projections & Scenarios
    scenarios = fin.get("scenarios", {})
    md.append("## 5. Predictive 12-Month Financial Scenarios")
    md.append(f"- **Retail Price**: ${fin.get('retail_price', 0):.2f}")
    md.append(f"- **Production Budget**: ${fin.get('production_cost', 0):.2f}")
    md.append(f"- **Unit Net Margin**: ${fin.get('unit_net_margin', 0):.2f}")
    md.append(f"- **Breakeven Threshold**: **{fin.get('breakeven_units', 0)} units**\n")

    md.append("| Scenario | Monthly Units | 12-Mo Volume | 12-Mo Gross | 12-Mo Net Profit | Breakeven |")
    md.append("| :--- | :--- | :--- | :--- | :--- | :--- |")
    for s_key, sc in scenarios.items():
        proj = sc.get("projections", {})
        md.append(
            f"| {sc.get('label')} | {sc.get('monthly_units')} | "
            f"{proj.get('12_month_units')} | ${proj.get('12_month_gross_revenue', 0):,.2f} | "
            f"${proj.get('12_month_net_profit', 0):,.2f} | {sc.get('months_to_breakeven')} mos |"
        )
    md.append("")

    # 6. Provenance & Epistemic Footnote
    md.append("---")
    md.append("### Data Provenance & Methodology Statement")
    md.append("All analytical values are classified according to the Comic Radar OS Epistemic Standard:")
    md.append("- **Observed**: Scraped retail ranks, list prices, and review counts.")
    md.append("- **Estimated**: KDP unit printing formulas and contractual royalty rates.")
    md.append("- **Statistical Prediction**: Empirical piecewise logarithmic BSR velocity curves, COS weighted models, and decay regression.")
    md.append("- **Editorial Assessment**: Curated complaint categories, lifecycle staging, and strategic recommendations.")

    return "\n".join(md)
