"""
Unit and Integration Tests for Phase 5: Publishing, Distribution & Feedback Loop (Stage 08 to 01)
tests/test_publishing_feedback_loop.py

Verifies:
1. Publishing package persistence (Metadata, KDP 7-Keywords, Channels).
2. Launch performance tracking and forecast variance calculation.
3. The Closed Feedback Loop:
   - Injects actual telemetry and review feedback into Stage 01 Market Intelligence.
   - Injects retrospective post-mortems into the Hypothesis Lab.
   - Completes Stage 08 deliverables, closing the perpetual publishing loop.
"""
import pytest
import uuid
from fastapi.testclient import TestClient

from server import app
from db.db_publishing import (
    init_publishing_tables,
    save_publishing_package,
    get_publishing_package,
    save_launch_performance,
    get_launch_performance,
    trigger_feedback_loop_to_market_intel
)
from db.db_pipeline import get_project_pipeline, get_opportunity_reports


@pytest.fixture
def test_client():
    return TestClient(app)


@pytest.fixture
def seeded_publishing_project():
    slug = f"phase5-test-{uuid.uuid4().hex[:6]}"
    return slug


def test_save_publishing_package(test_client, seeded_publishing_project):
    res = test_client.post(
        "/api/publishing/package/save",
        json={
            "project_slug": seeded_publishing_project,
            "publication_title": "Crimson Alchemist: Vol 1",
            "subtitle": "A Steampunk Fantasy Manga",
            "format": "Tankobon Paperback & Kindle",
            "list_price": 13.99,
            "asin": "B0PHASE501",
            "isbn": "978-1582405018",
            "kdp_keywords": [
                "steampunk alchemist manga series",
                "victorian fantasy graphic novel",
                "reincarnation revenge manga",
                "morally grey female lead",
                "antihero fantasy adventure",
                "dark academia manga paperback",
                "magic metallurgy martial series"
            ],
            "distribution_channels": ["Amazon KDP", "IngramSpark", "Webtoon"]
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    pkg = data["package"]
    assert pkg["project_slug"] == seeded_publishing_project
    assert len(pkg["kdp_keywords"]) == 7
    assert pkg["list_price"] == 13.99

    # Verify Stage 08 deliverable completion
    pipeline = get_project_pipeline(seeded_publishing_project)
    stage8_delivs = pipeline["deliverables"]["8"]
    kw_deliv = next((d for d in stage8_delivs if d["id"] == "kdp_7_keywords"), None)
    assert kw_deliv is not None
    assert kw_deliv["done"] is True


def test_launch_performance_and_variance(test_client, seeded_publishing_project):
    res = test_client.post(
        "/api/publishing/performance/save",
        json={
            "project_slug": seeded_publishing_project,
            "package_id": f"pkg-{seeded_publishing_project}",
            "units_sold": 1800,
            "gross_revenue": 25182.0,
            "net_royalties": 9810.0,
            "peak_bsr": 280,
            "avg_review_rating": 4.8,
            "review_count": 115,
            "ad_spend": 1600.0,
            "acos_pct": 16.3,
            "forecast_units": 1200,
            "forecast_royalties": 6540.0,
            "recurring_reader_praise": "Exceptional chemical magic system and anti-heroine agency.",
            "recurring_reader_complaints": "Book 1 ended on an unbearable cliffhanger."
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    perf = data["performance"]
    assert perf["units_sold"] == 1800
    assert perf["peak_bsr"] == 280
    assert perf["forecast_variance_pct"] == 50.0  # (1800 - 1200)/1200 * 100 = +50.0%


def test_closed_feedback_loop_execution(test_client, seeded_publishing_project):
    # Execute the closed feedback loop
    res = test_client.post(
        "/api/publishing/feedback-loop",
        json={
            "project_slug": seeded_publishing_project,
            "performance_data": {
                "project_slug": seeded_publishing_project,
                "units_sold": 2200,
                "gross_revenue": 30778.0,
                "net_royalties": 11990.0,
                "peak_bsr": 195,
                "forecast_units": 1500,
                "recurring_reader_praise": "Complex alchemical politics and fast pacing.",
                "recurring_reader_complaints": "Would like more backstory on the guild master.",
                "list_price": 13.99,
                "asin": "B0FEEDBACKLOOP1"
            }
        }
    )
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True

    # 1. Verify Stage 08 deliverable performance_feedback is marked True
    pipeline = data["pipeline"]
    stage8_delivs = pipeline["deliverables"]["8"]
    feedback_deliv = next((d for d in stage8_delivs if d["id"] == "performance_feedback"), None)
    assert feedback_deliv is not None
    assert feedback_deliv["done"] is True

    # 2. Verify Market Opportunity Report was injected into Stage 01
    opp_report = data["market_opportunity_report"]
    assert opp_report is not None
    assert "Launch Analysis" in opp_report["title"]
    assert opp_report["status"] == "Feedback Signal"
    assert "2200 Units Sold" in opp_report["subgenre"]

    # Verify retrieval from Stage 01 reports endpoint
    reports = get_opportunity_reports(slug=seeded_publishing_project)
    assert len(reports) >= 1
    found_feedback = next((r for r in reports if r["report_id"] == opp_report["report_id"]), None)
    assert found_feedback is not None

    # 3. Verify Hypothesis Lab recorded the retrospective post-mortem
    assert data["hypothesis_id"] is not None

    # 4. Verify transition history records the closed loop
    last_action = pipeline["history"][-1]
    assert "Feedback loop closed" in last_action["action"]
