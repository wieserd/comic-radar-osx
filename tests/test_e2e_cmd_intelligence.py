"""
End-to-End Integration Tests for Comic Market Decision Intelligence System (CMDIS)
tests/test_e2e_cmd_intelligence.py

Verifies complete multi-tier data flow:
1. Franchise & Series registration in Hierarchical Comic Ontology (Layer B).
2. Multi-point longitudinal snapshot recording in Time-Series Warehouse (Layer C).
3. Directional momentum and alert triggering (Suite 14).
4. Review sentiment and complaint mining (Suite 11).
5. Volume-to-volume decay modeling (Suite 10).
6. Blue Ocean saturation index computation (Suite 09).
7. Explainable Commercial Opportunity Score & Financial simulation (Suite 12).
8. Unified Cross-Suite Executive Opportunity Report synthesis (Layer D).
9. Complete Data Provenance audit trail verification (Layer A).
10. Multi-format export to Markdown, JSON, and CSV.
"""

import pytest
import uuid
import json
from datetime import datetime, timezone, timedelta

from db.db_comic_ontology import (
    create_or_get_franchise,
    create_or_get_series,
    add_or_update_volume,
    add_or_update_edition,
    link_creator_to_series,
    get_series_hierarchy,
    resolve_comic_identity
)
from db.db_historical_warehouse import (
    record_bsr_snapshot,
    record_price_snapshot,
    record_review_snapshot,
    calculate_asin_trajectory_summary
)
from engines.opportunity_alerts_engine import evaluate_title_alert
from engines.reader_complaint_engine import classify_reader_complaints
from engines.series_decay_engine import analyze_series_decay_from_volumes
from engines.genre_saturation_engine import evaluate_microgenre_opportunity
from engines.predictive_cos_engine import (
    calculate_commercial_opportunity_score,
    simulate_production_scenarios
)
from engines.cross_suite_pipeline import (
    synthesize_executive_opportunity_report,
    export_executive_brief_markdown
)
from engines.export_manager import (
    export_report_to_json,
    export_report_to_csv
)


def test_complete_e2e_cmd_intelligence_pipeline():
    # Step 1: Register Franchise & Series in Ontology (Layer B)
    f_name = f"Chronicles of Aethelgard Universe_{uuid.uuid4().hex[:4]}"
    franchise = create_or_get_franchise(name=f_name, publisher_name="Solaris Imprint")
    assert franchise["id"] is not None

    series = create_or_get_series(
        title="Chronicles of Aethelgard",
        franchise_id=franchise["id"],
        format_profile="deluxe_hardcover",
        primary_genre="Dark Fantasy Romance",
        target_audience="adult"
    )
    assert series["id"] is not None

    # Step 2: Add Volume & Edition with ASIN
    test_asin = f"B0{uuid.uuid4().hex[:8].upper()}"
    test_isbn = f"978{uuid.uuid4().hex[:10]}"

    vol1 = add_or_update_volume(
        series_id=series["id"],
        volume_number=1,
        title="Volume 1: The Broken Dawn",
        page_count=320,
        asin=test_asin,
        isbn13=test_isbn
    )
    add_or_update_edition(
        volume_id=vol1["id"],
        edition_type="deluxe_hardcover",
        price=24.99,
        binding="casebound",
        color_mode="full_color",
        asin=test_asin,
        isbn13=test_isbn
    )
    link_creator_to_series(series["id"], "Elena Vance", role="writer", credit_order=1)
    link_creator_to_series(series["id"], "Kenji Sato", role="artist", credit_order=2)

    # Verify identity resolution
    resolution = resolve_comic_identity(test_asin)
    assert resolution is not None
    assert resolution["series"]["title"] == "Chronicles of Aethelgard"

    # Step 3: Record Longitudinal Snapshots in Warehouse (Layer C)
    now = datetime.now(timezone.utc)
    t1 = (now - timedelta(days=14)).isoformat()
    t2 = (now - timedelta(days=7)).isoformat()
    t3 = now.isoformat()

    # Rank improved from 4500 to 1200 (Surge!)
    record_bsr_snapshot(test_asin, 4500, captured_at=t1)
    record_bsr_snapshot(test_asin, 2800, captured_at=t2)
    record_bsr_snapshot(test_asin, 1200, captured_at=t3)

    record_price_snapshot(test_asin, 24.99, list_price=29.99, captured_at=t3)
    record_review_snapshot(test_asin, 280, rating_score=4.7, captured_at=t3)

    # Step 4: Verify Trajectory & Alert Generation (Suite 14)
    trajectory = calculate_asin_trajectory_summary(test_asin)
    assert trajectory["has_history"] is True
    assert trajectory["current_bsr"] == 1200
    assert trajectory["momentum"] == "accelerating"

    alert = evaluate_title_alert(test_asin, title="Chronicles of Aethelgard")
    assert alert is not None
    assert alert["alert_type"] == "title_surge"

    # Step 5: Reader Complaint Diagnostics (Suite 11)
    sample_reviews = [
        "Incredible artwork and character chemistry!",
        "The pacing was a bit slow in chapter 4, but the climax was unforgettable.",
        "Loved the lore and the romance progression."
    ]
    complaints = classify_reader_complaints(sample_reviews)
    assert complaints["total_reviews_analyzed"] == 3
    assert complaints["overall_reader_friction_index"] >= 0.0

    # Step 6: Series Retention Decay (Suite 10)
    volumes_perf = [
        {"volume_number": 1, "bsr_rank": 1200, "price": 24.99, "reviews_count": 280},
        {"volume_number": 2, "bsr_rank": 1800, "price": 24.99, "reviews_count": 140}
    ]
    decay = analyze_series_decay_from_volumes(volumes_perf, series_title="Chronicles of Aethelgard")
    assert decay["vol1_to_vol2_retention_pct"] > 60.0
    assert "retention_tier" in decay

    # Step 7: Saturation & Opportunity Evaluation (Suite 09)
    market = evaluate_microgenre_opportunity(
        genre_name="Dark Fantasy Romance",
        active_competitors=45,
        median_monthly_sales=380.0,
        review_growth_rate_pct=22.0,
        rank_velocity_momentum="accelerating"
    )
    assert market["opportunity_score"] > 65.0
    assert market["is_underserved"] is True

    # Step 8: Full Cross-Suite Pipeline Synthesis (Layer D)
    concept_input = {
        "title": "Chronicles of Aethelgard",
        "primary_genre": "Dark Fantasy Romance",
        "synopsis": "A dark fantasy romance about immortal knights.",
        "active_competitors": 45,
        "median_monthly_sales": 380.0,
        "retail_price": 24.99,
        "print_unit_cost": 4.50,
        "production_budget": 6000.0,
        "comp_reader_reviews": sample_reviews,
        "comp_volumes": volumes_perf
    }
    report = synthesize_executive_opportunity_report(concept_input)
    assert report["title"] == "Chronicles of Aethelgard"
    assert report["commercial_opportunity_score"]["cos_score"] > 60.0
    assert report["financial_scenarios"]["breakeven_units"] > 0

    # Step 9: Verify Layer A Data Provenance
    assert "_provenance" in report
    assert "overall_opportunity" in report["_provenance"]
    assert report["_provenance"]["overall_opportunity"]["provenance"]["data_type"] == "statistical_prediction"

    # Step 10: Multi-Format Exports
    md_brief = export_executive_brief_markdown(report)
    assert "# Executive Comic Market Opportunity Brief: Chronicles of Aethelgard" in md_brief

    json_str = export_report_to_json(report)
    parsed = json.loads(json_str)
    assert parsed["title"] == "Chronicles of Aethelgard"

    csv_str = export_report_to_csv(report)
    assert "EXECUTIVE OPPORTUNITY BRIEF" in csv_str
    assert "Chronicles of Aethelgard" in csv_str
