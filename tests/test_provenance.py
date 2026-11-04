"""
Unit tests for Comic Radar OS Data Provenance Framework (engines/provenance_model.py)
"""
import pytest
from engines.provenance_model import (
    MetricDataType,
    DataProvenanceEnvelope,
    ProvenancedMetric,
    observed_metric,
    statistical_prediction_metric,
    estimated_metric,
    editorial_assessment_metric,
    wrap_bsr_velocity_output,
)
from engines.bsr_sales_model import calculate_empirical_sales_velocity


def test_provenance_envelope_validation():
    # Valid envelope
    env = DataProvenanceEnvelope(
        source="Amazon Live Telemetry",
        data_type=MetricDataType.OBSERVED,
        confidence_pct=100.0,
        coverage_scope="US Comics"
    )
    assert env.data_type == "observed"
    assert env.confidence_pct == 100.0
    assert env.retrieved_at is not None

    # Invalid data_type raises ValueError
    with pytest.raises(ValueError):
        DataProvenanceEnvelope(source="Test", data_type="invalid_type")

    # Clamping confidence percentage
    env_clamped = DataProvenanceEnvelope(source="Test", data_type="estimated", confidence_pct=150.0)
    assert env_clamped.confidence_pct == 100.0


def test_provenanced_metric_factories():
    # Observed metric
    m_obs = observed_metric("bsr_rank", 1450, source="Scraper Live")
    assert m_obs.metric == "bsr_rank"
    assert m_obs.value == 1450
    assert m_obs.provenance.data_type == "observed"
    assert m_obs.provenance.confidence_pct == 100.0

    # Statistical prediction metric
    m_stat = statistical_prediction_metric(
        name="est_monthly_units",
        value=350,
        source="BSR Curve V2",
        confidence_pct=88.5,
        confidence_interval=[290.0, 410.0]
    )
    assert m_stat.provenance.data_type == "statistical_prediction"
    assert m_stat.provenance.confidence_interval == [290.0, 410.0]
    assert m_stat.provenance.confidence_pct == 88.5

    # Estimated metric
    m_est = estimated_metric("print_cost", 4.25, source="KDP Print Formula")
    assert m_est.provenance.data_type == "estimated"
    assert m_est.value == 4.25

    # Editorial assessment metric
    m_edit = editorial_assessment_metric("trope_trope_enemies_to_lovers", True, evaluator="Curator Team")
    assert m_edit.provenance.data_type == "editorial_assessment"
    assert m_edit.value is True

    # Dictionary serialization
    d = m_stat.to_dict()
    assert "metric" in d
    assert "value" in d
    assert "provenance" in d
    assert d["provenance"]["source"] == "BSR Curve V2"


def test_wrap_bsr_velocity_output():
    # Calculate raw velocity from bsr_sales_model
    raw_velocity = calculate_empirical_sales_velocity(rank=2500)
    assert raw_velocity["est_monthly_units"] > 0

    # Wrap with provenance
    enriched = wrap_bsr_velocity_output(raw_velocity, asin="B00EXAMPLE")
    assert "_provenance" in enriched
    assert "est_daily_units" in enriched["_provenance"]
    assert "est_monthly_units" in enriched["_provenance"]
    assert "velocity_tier" in enriched["_provenance"]

    prov_units = enriched["_provenance"]["est_monthly_units"]
    assert prov_units["provenance"]["data_type"] == "statistical_prediction"
    assert prov_units["value"] == raw_velocity["est_monthly_units"]
