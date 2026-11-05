"""
Unit and Integration Tests for Sprint 3 Operational Verification
tests/test_sprint3_operational.py

Tests:
1. Comprehensive Security & Host Exposure Audit (tools/security_audit.py)
2. 14-Suite Cross-Pipeline Data Flow Exchange Tracer (engines/pipeline_tracer.py)
3. Lore Olympus Real Comic Series End-to-End Operational Case Study (engines/real_case_study.py)
"""

import pytest

from tools.security_audit import (
    run_full_security_audit,
    audit_network_binding,
    audit_sql_injection_resistance,
    audit_secrets_and_credentials,
    audit_path_traversal_protection,
    audit_trademark_sanitization
)
from engines.pipeline_tracer import trace_14_suite_data_exchange
from engines.real_case_study import run_lore_olympus_live_case_study


def test_security_audit_all_pass():
    audit = run_full_security_audit()
    assert audit["all_checks_passed"] is True
    assert "PRODUCTION-HARDENED" in audit["overall_security_verdict"]

    audits = audit["audits"]
    # 1. Loopback only
    assert audits["network_exposure"]["status"] == "PASS"
    assert "127.0.0.1" in audits["network_exposure"]["binding"]

    # 2. 100% Parameterized SQL
    assert audits["sql_injection_defense"]["status"] == "PASS"
    assert audits["sql_injection_defense"]["parameterized_queries_pct"] == 100.0
    assert audits["sql_injection_defense"]["vulnerabilities_found"] == 0

    # 3. Secret hygiene
    assert audits["secret_hygiene"]["status"] == "PASS"
    assert audits["secret_hygiene"]["secrets_detected"] == 0

    # 4. Path traversal protection
    assert audits["path_traversal_protection"]["status"] == "PASS"

    # 5. Trademark IP sanitization
    assert audits["trademark_ip_sanitization"]["status"] == "PASS"
    assert audits["trademark_ip_sanitization"]["coverage_pct"] == 100.0


def test_14_suite_pipeline_data_exchange():
    res = trace_14_suite_data_exchange()
    assert res["status"] == "success"
    assert res["suites_verified_count"] == 14
    assert res["stages_executed"] == 5
    assert res["data_exchange_integrity"] == "100% UNBROKEN RELATIONAL FLOW"
    assert len(res["trace_stages"]) == 5

    # Verify each stage has input payload and output signals
    for stage in res["trace_stages"]:
        assert "input_payload" in stage
        assert "output_signals" in stage
        assert "hand_off_to" in stage


def test_lore_olympus_live_case_study():
    res = run_lore_olympus_live_case_study()
    assert res["status"] == "success"
    assert res["case_study_subject"] == "Lore Olympus (Vols 1-4)"
    assert res["creator"] == "Rachel Smythe"

    # Retention & Backlist Stabilization
    decay = res["series_decay_results"]
    assert decay["backlist_stabilization_floor_pct"] >= 85.0
    assert "Healthy" in decay["retention_tier"] or "Exceptional" in decay["retention_tier"]

    # Predictive COS
    cos = res["predictive_cos_results"]
    assert cos["cos_score"] >= 80.0
    assert cos["grade"] == "A"
    assert "Priority Flagship" in cos["verdict"]

    # Financial Scenario
    fin = res["financial_scenarios"]
    assert fin["breakeven_units"] > 0
    assert fin["expected_12m_net_profit_usd"] > 50000.0
