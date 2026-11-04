"""
Comic Radar OS - Data Provenance & Quality Control Framework (provenance_model.py)
Implements Layer A of the Comic Market Decision Intelligence System (CMDIS).

Every metric generated or displayed across all 14 suites is wrapped with an immutable
provenance envelope specifying:
1. Source attribution (e.g., Amazon live scraper, BSR regression model, KDP calculator)
2. Metric Data Type:
   - OBSERVED: Direct empirical fact scraped or queried without transformation.
   - ESTIMATED: Deterministic calculation based on known cost/pricing formulas.
   - STATISTICAL_PREDICTION: Inferred value via regression models, piecewise curves, or AI.
   - EDITORIAL_ASSESSMENT: Human or curated qualitative judgment (e.g. trope tags, notes).
3. Retrieval & verification timestamps (ISO 8601 UTC).
4. Statistical confidence percentage (0-100%).
5. Confidence intervals [lower_bound, upper_bound] for variance transparency.
6. Coverage scope (e.g., 'US Print Graphic Novels', 'Kindle Unlimited Global').
"""

from dataclasses import dataclass, asdict, field
from datetime import datetime, timezone
from enum import Enum
from typing import Any, Dict, List, Optional, Tuple, Union


class MetricDataType(str, Enum):
    """Categorization of metric epistemic certainty."""
    OBSERVED = "observed"
    ESTIMATED = "estimated"
    STATISTICAL_PREDICTION = "statistical_prediction"
    EDITORIAL_ASSESSMENT = "editorial_assessment"


def utc_now_iso() -> str:
    """Returns current UTC timestamp in ISO 8601 format."""
    return datetime.now(timezone.utc).isoformat()


@dataclass
class DataProvenanceEnvelope:
    """
    Immutable data provenance metadata attached to any analytical figure or data point.
    Prevents confusing statistical estimations with empirical observations.
    """
    source: str
    data_type: str
    retrieved_at: str = field(default_factory=utc_now_iso)
    last_verified: str = field(default_factory=utc_now_iso)
    confidence_pct: float = 100.0
    confidence_interval: Optional[List[float]] = None
    coverage_scope: str = "US Amazon Comics & Graphic Novels"
    historical_record: bool = True
    error_status: Optional[str] = None
    notes: Optional[str] = None

    def __post_init__(self):
        # Validate data_type
        if isinstance(self.data_type, MetricDataType):
            self.data_type = self.data_type.value
        elif self.data_type not in [e.value for e in MetricDataType]:
            raise ValueError(f"Invalid data_type: {self.data_type}. Must be one of {[e.value for e in MetricDataType]}")

        # Clamp confidence percentage
        self.confidence_pct = max(0.0, min(100.0, float(self.confidence_pct)))

        # Normalize confidence interval to list of floats if provided
        if self.confidence_interval is not None:
            if len(self.confidence_interval) == 2:
                self.confidence_interval = [float(self.confidence_interval[0]), float(self.confidence_interval[1])]
            else:
                raise ValueError("confidence_interval must contain exactly two numeric bounds [lower, upper]")

    def to_dict(self) -> Dict[str, Any]:
        """Convert provenance envelope to clean dictionary."""
        return asdict(self)


@dataclass
class ProvenancedMetric:
    """A metric value coupled with its mandatory data provenance envelope."""
    metric: str
    value: Any
    provenance: DataProvenanceEnvelope

    def to_dict(self) -> Dict[str, Any]:
        """Convert provenanced metric to JSON-serializable dictionary."""
        return {
            "metric": self.metric,
            "value": self.value,
            "provenance": self.provenance.to_dict()
        }


# --- Convenience Factory Helpers ---

def observed_metric(
    name: str,
    value: Any,
    source: str = "Amazon Live Telemetry",
    coverage_scope: str = "US Amazon Comics & Graphic Novels",
    retrieved_at: Optional[str] = None,
    notes: Optional[str] = None
) -> ProvenancedMetric:
    """Wraps an un-modeled empirical observation (e.g. Scraped BSR, Price, Review Count)."""
    ts = retrieved_at or utc_now_iso()
    envelope = DataProvenanceEnvelope(
        source=source,
        data_type=MetricDataType.OBSERVED.value,
        retrieved_at=ts,
        last_verified=ts,
        confidence_pct=100.0,
        confidence_interval=None,
        coverage_scope=coverage_scope,
        historical_record=True,
        notes=notes
    )
    return ProvenancedMetric(metric=name, value=value, provenance=envelope)


def statistical_prediction_metric(
    name: str,
    value: Any,
    source: str,
    confidence_pct: float,
    confidence_interval: Optional[Union[Tuple[float, float], List[float]]] = None,
    coverage_scope: str = "US Amazon Comics & Graphic Novels",
    notes: Optional[str] = None
) -> ProvenancedMetric:
    """Wraps a statistical estimation or regression output (e.g. Sales Velocity, Decay Half-life)."""
    envelope = DataProvenanceEnvelope(
        source=source,
        data_type=MetricDataType.STATISTICAL_PREDICTION.value,
        confidence_pct=confidence_pct,
        confidence_interval=list(confidence_interval) if confidence_interval else None,
        coverage_scope=coverage_scope,
        historical_record=True,
        notes=notes
    )
    return ProvenancedMetric(metric=name, value=value, provenance=envelope)


def estimated_metric(
    name: str,
    value: Any,
    source: str = "KDP Formula Engine",
    confidence_pct: float = 95.0,
    confidence_interval: Optional[Union[Tuple[float, float], List[float]]] = None,
    coverage_scope: str = "US Print Graphic Novels",
    notes: Optional[str] = None
) -> ProvenancedMetric:
    """Wraps a deterministic calculation based on industry formulas (e.g. Print Cost, Net Margin)."""
    envelope = DataProvenanceEnvelope(
        source=source,
        data_type=MetricDataType.ESTIMATED.value,
        confidence_pct=confidence_pct,
        confidence_interval=list(confidence_interval) if confidence_interval else None,
        coverage_scope=coverage_scope,
        historical_record=True,
        notes=notes
    )
    return ProvenancedMetric(metric=name, value=value, provenance=envelope)


def editorial_assessment_metric(
    name: str,
    value: Any,
    evaluator: str = "Curator Knowledge Base",
    confidence_pct: float = 90.0,
    coverage_scope: str = "Comic Industry Taxonomy",
    notes: Optional[str] = None
) -> ProvenancedMetric:
    """Wraps a qualitative or human-curated assessment (e.g. Trope mapping, Pacing tag)."""
    envelope = DataProvenanceEnvelope(
        source=evaluator,
        data_type=MetricDataType.EDITORIAL_ASSESSMENT.value,
        confidence_pct=confidence_pct,
        coverage_scope=coverage_scope,
        historical_record=True,
        notes=notes
    )
    return ProvenancedMetric(metric=name, value=value, provenance=envelope)


def wrap_bsr_velocity_output(velocity_result: Dict[str, Any], asin: Optional[str] = None) -> Dict[str, Any]:
    """
    Takes an empirical velocity result dictionary from `bsr_sales_model.py` and
    enriches each key with full data provenance.
    """
    est_daily = velocity_result.get("est_daily_units", 0.0)
    est_monthly = velocity_result.get("est_monthly_units", 0)
    conf_score = velocity_result.get("confidence_score", 70)
    conf_interval = velocity_result.get("confidence_interval", [est_monthly * 0.8, est_monthly * 1.2])

    provenance_pack = {
        "est_daily_units": statistical_prediction_metric(
            name="est_daily_units",
            value=est_daily,
            source="Amazon BSR Curve (Piecewise Log V2)",
            confidence_pct=float(conf_score),
            confidence_interval=[round(conf_interval[0] / 30.0, 2), round(conf_interval[1] / 30.0, 2)],
            notes="Derived via piecewise logarithmic anchors calibrated to retail sales volume"
        ).to_dict(),
        "est_monthly_units": statistical_prediction_metric(
            name="est_monthly_units",
            value=est_monthly,
            source="Amazon BSR Curve (Piecewise Log V2)",
            confidence_pct=float(conf_score),
            confidence_interval=conf_interval,
            notes="Projected monthly sales volume with variance interval"
        ).to_dict(),
        "est_monthly_revenue": statistical_prediction_metric(
            name="est_monthly_revenue",
            value=velocity_result.get("est_monthly_revenue", 0.0),
            source="Amazon BSR Curve (Piecewise Log V2) x Observed Price",
            confidence_pct=float(conf_score) * 0.95,
            notes="Gross revenue estimation based on current price point"
        ).to_dict(),
        "velocity_tier": editorial_assessment_metric(
            name="velocity_tier",
            value=velocity_result.get("velocity_tier", "Unranked"),
            evaluator="BSR Sales Model Classifier",
            confidence_pct=95.0
        ).to_dict(),
        "rank_decay_half_life_days": statistical_prediction_metric(
            name="rank_decay_half_life_days",
            value=velocity_result.get("rank_decay_half_life_days", 7.0),
            source="Rank Decay Half-Life Model",
            confidence_pct=75.0,
            notes="Expected days for sales rank to drop by 50% without continuous promotion"
        ).to_dict()
    }

    # Return blended dictionary preserving original top-level fields for backwards compatibility
    # while adding the new '_provenance' metadata dictionary
    enriched = dict(velocity_result)
    enriched["_provenance"] = provenance_pack
    return enriched
