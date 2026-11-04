"""
Unit tests for Structured Export Utility Subsystem (engines/export_manager.py)
"""
import pytest
import json
import csv
import io
from engines.export_manager import (
    export_report_to_json,
    export_report_to_csv,
    export_asin_time_series_to_csv,
    export_series_hierarchy_to_json
)
from engines.cross_suite_pipeline import synthesize_executive_opportunity_report
from db.db_comic_ontology import (
    create_or_get_franchise,
    create_or_get_series,
    add_or_update_volume
)
from db.db_historical_warehouse import (
    record_bsr_snapshot,
    record_price_snapshot
)


def test_export_report_to_json():
    report = synthesize_executive_opportunity_report({"title": "Test Manga"})
    json_str = export_report_to_json(report)
    parsed = json.loads(json_str)
    assert parsed["title"] == "Test Manga"
    assert "commercial_opportunity_score" in parsed
    assert "_provenance" in parsed


def test_export_report_to_csv():
    report = synthesize_executive_opportunity_report({"title": "Test Comic"})
    csv_str = export_report_to_csv(report)
    assert "EXECUTIVE OPPORTUNITY BRIEF" in csv_str
    assert "Test Comic" in csv_str
    assert "COS DIMENSION BREAKDOWN" in csv_str
    assert "MARKET SATURATION METRICS" in csv_str
    assert "PREDICTIVE FINANCIAL SCENARIOS" in csv_str

    # Verify CSV is parseable
    reader = csv.reader(io.StringIO(csv_str))
    rows = list(reader)
    assert len(rows) > 10


def test_export_asin_time_series_to_csv():
    asin = "EXPORTASIN01"
    record_bsr_snapshot(asin, 1500)
    record_price_snapshot(asin, 14.99, list_price=19.99)

    csv_str = export_asin_time_series_to_csv(asin, lookback_days=7)
    assert asin in csv_str
    assert "Snapshot Date" in csv_str


def test_export_series_hierarchy_to_json():
    f = create_or_get_franchise("Export Universe")
    series = create_or_get_series("Export Series", franchise_id=f["id"])
    add_or_update_volume(series["id"], 1, "Vol 1")

    json_str = export_series_hierarchy_to_json(series["id"])
    assert json_str is not None
    parsed = json.loads(json_str)
    assert parsed["title"] == "Export Series"
    assert len(parsed["volumes"]) >= 1
