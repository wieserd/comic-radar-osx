"""
Unit and integration tests for Consolidated Intelligence Pipeline
tests/test_cross_suite_pipeline.py
"""
import pytest
from fastapi.testclient import TestClient
from server import app
from engines.cross_suite_pipeline import (
    synthesize_executive_opportunity_report,
    export_executive_brief_markdown
)


@pytest.fixture
def client():
    return TestClient(app)


def test_synthesize_executive_opportunity_report():
    concept = {
        "title": "Neon Necromancer",
        "primary_genre": "Cyberpunk Fantasy",
        "synopsis": "A rogue technomancer resurrects digital souls in a neon-drenched metropolis.",
        "active_competitors": 65,
        "median_monthly_sales": 340.0,
        "review_growth_rate_pct": 24.0,
        "rank_velocity_momentum": "accelerating",
        "retail_price": 16.99,
        "print_unit_cost": 3.95,
        "production_budget": 5000.0,
        "comp_reader_reviews": [
            "Loved the neon aesthetic, but the pacing felt a bit dragged out in chapter 3.",
            "Great action scenes, beautiful coloring."
        ]
    }

    report = synthesize_executive_opportunity_report(concept)
    assert report["title"] == "Neon Necromancer"
    assert report["primary_genre"] == "Cyberpunk Fantasy"

    # 1. Commercial Opportunity Score
    cos = report["commercial_opportunity_score"]
    assert "cos_score" in cos
    assert "factor_breakdown" in cos
    assert cos["cos_score"] > 50.0

    # 2. Market Saturation
    sat = report["market_saturation"]
    assert "saturation" in sat
    assert "trend_lifecycle" in sat

    # 3. Audience Diagnostics
    diag = report["audience_complaint_diagnostics"]
    assert "overall_reader_friction_index" in diag
    assert "complaint_breakdown" in diag

    # 4. Series Decay Benchmarks
    decay = report["series_decay_benchmark"]
    assert "vol1_to_vol2_retention_pct" in decay
    assert "retention_tier" in decay

    # 5. Financial Scenarios
    fin = report["financial_scenarios"]
    assert "scenarios" in fin
    assert "breakeven_units" in fin
    assert "expected" in fin["scenarios"]

    # 6. Provenance
    assert "_provenance" in report


def test_export_executive_brief_markdown():
    concept = {
        "title": "Crown of Ash and Starlight",
        "primary_genre": "Romantasy Manga",
        "active_competitors": 45,
        "median_monthly_sales": 420.0,
        "retail_price": 15.99
    }
    report = synthesize_executive_opportunity_report(concept)
    md = export_executive_brief_markdown(report)

    assert "# Executive Comic Market Opportunity Brief: Crown of Ash and Starlight" in md
    assert "Commercial Opportunity Score (COS)" in md
    assert "Market Saturation & Category Lifecycle" in md
    assert "Reader Psychology & Friction Remediation" in md
    assert "Series Retention & Volume Decay Benchmarks" in md
    assert "Predictive 12-Month Financial Scenarios" in md
    assert "Data Provenance & Methodology Statement" in md


def test_pipeline_api_endpoints(client):
    payload = {
        "title": "Chronicles of the Iron Sky",
        "primary_genre": "Steampunk Adventure",
        "active_competitors": 70,
        "median_monthly_sales": 310.0,
        "retail_price": 14.99
    }

    # 1. Synthesize API
    res_synth = client.post("/api/intelligence/pipeline/synthesize", json=payload)
    assert res_synth.status_code == 200
    data_synth = res_synth.json()
    assert data_synth["status"] == "success"
    assert "report" in data_synth
    assert data_synth["report"]["title"] == "Chronicles of the Iron Sky"

    # 2. Export Brief API
    res_brief = client.post("/api/intelligence/pipeline/export-brief", json=payload)
    assert res_brief.status_code == 200
    data_brief = res_brief.json()
    assert data_brief["status"] == "success"
    assert "markdown" in data_brief
    assert "# Executive Comic Market Opportunity Brief" in data_brief["markdown"]

    # 3. Opportunity Inbox API
    res_inbox = client.get("/api/intelligence/inbox")
    assert res_inbox.status_code == 200
    assert res_inbox.json()["status"] == "success"

    # 4. Custom Series Decay API
    decay_payload = {
        "series_title": "Api Test Series",
        "category_key": "comics_main",
        "volumes": [
            {"volume_number": 1, "bsr_rank": 1200, "price": 12.99},
            {"volume_number": 2, "bsr_rank": 2400, "price": 12.99}
        ]
    }
    res_decay = client.post("/api/intelligence/series-decay/custom", json=decay_payload)
    assert res_decay.status_code == 200
    assert res_decay.json()["status"] == "success"
    assert "decay_analysis" in res_decay.json()
