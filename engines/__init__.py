"""
Business Intelligence, Diagnostic, and Strategy Engines Package.
"""
from engines.kdp_economics import (
    COMIC_STOPWORDS,
    MAJOR_PUBLISHERS,
    TRADEMARK_PROTECTED_TERMS,
    is_trademark_protected,
    calculate_kdp_royalty,
    detect_publisher_category,
    detect_volume_info,
    estimate_daily_sales,
)
from engines.bsr_sales_model import (
    calculate_empirical_sales_velocity,
    compute_confidence_score,
    determine_velocity_tier,
)
from engines.community_intel import (
    analyze_creator_footprint,
    extract_reddit_community_intel,
    extract_goodreads_intel,
)
from engines.blueprint_engine import (
    generate_comic_blueprints,
)
from engines.strategy_engine import (
    generate_strategic_attack_vectors,
    generate_complete_comic_strategy,
)
from engines.edition_resolver import (
    resolve_language_editions,
    is_manga_title,
    detect_asin_language,
)
from engines.portfolio_audit import (
    audit_personal_portfolio,
)
from engines.analytics import (
    evaluate_opportunity,
    extract_keywords_and_tropes,
    generate_actionable_insights,
    analyze_asin_intelligence,
)
from engines.category_analytics import analyze_category_deepdive
from engines.creator_analytics import analyze_creator_dossier
from engines.publisher_analytics import build_publisher_dossier, get_bestseller_publishers_radar
from engines.publisher_share_engine import build_publisher_share_matrix
from engines.genre_analytics import analyze_genre_research, GENRE_PRESETS
from engines.industry_news_analytics import get_macro_industry_telemetry
from engines.industry_wire_engine import get_industry_wire_feed, sync_industry_wire_feed
from engines.manga_profile_engine import (
    list_taxonomy_dimensions,
    list_taxonomy_tags,
    search_taxonomy,
    create_custom_tag,
    validate_manga_profile,
    generate_manga_concept,
    export_profile_markdown,
    save_manga_genre_profile,
    get_manga_genre_profile,
)
from engines.telemetry_distiller import (
    analyze_telemetry_distillation,
    distill_creator_to_knowledge,
    distill_publisher_to_knowledge,
)

from engines.concept_forge import (
    get_forge_trope_catalog,
    synthesize_concept_playbook
)
from engines.provenance_model import (
    DataProvenanceEnvelope,
    ProvenancedMetric,
    MetricDataType,
    observed_metric,
    statistical_prediction_metric,
    estimated_metric,
    editorial_assessment_metric,
    wrap_bsr_velocity_output
)
from engines.series_decay_engine import (
    assess_retention_tier,
    analyze_series_decay_from_volumes,
    analyze_series_decay_from_ontology
)
from engines.reader_complaint_engine import (
    classify_reader_complaints,
    COMPLAINT_TAXONOMY
)
from engines.genre_saturation_engine import (
    calculate_genre_saturation_index,
    determine_trend_lifecycle,
    evaluate_microgenre_opportunity
)
from engines.opportunity_alerts_engine import (
    evaluate_title_alert,
    evaluate_microgenre_alert,
    generate_consolidated_opportunity_inbox
)
from engines.predictive_cos_engine import (
    calculate_commercial_opportunity_score,
    simulate_production_scenarios,
    grade_score,
    DEFAULT_COS_WEIGHTS
)
from engines.backtesting_harness import (
    calculate_mape,
    evaluate_backtest_window,
    calibrate_cos_weights
)
from engines.cross_suite_pipeline import (
    synthesize_executive_opportunity_report,
    export_executive_brief_markdown
)
from engines.export_manager import (
    export_report_to_json,
    export_report_to_csv,
    export_asin_time_series_to_csv,
    export_series_hierarchy_to_json
)

__all__ = [
    "COMIC_STOPWORDS",
    "MAJOR_PUBLISHERS",
    "TRADEMARK_PROTECTED_TERMS",
    "is_trademark_protected",
    "calculate_kdp_royalty",
    "detect_publisher_category",
    "detect_volume_info",
    "estimate_daily_sales",
    "calculate_empirical_sales_velocity",
    "compute_confidence_score",
    "determine_velocity_tier",
    "analyze_creator_footprint",
    "extract_reddit_community_intel",
    "extract_goodreads_intel",
    "generate_comic_blueprints",
    "generate_strategic_attack_vectors",
    "generate_complete_comic_strategy",
    "resolve_language_editions",
    "is_manga_title",
    "detect_asin_language",
    "audit_personal_portfolio",
    "evaluate_opportunity",
    "extract_keywords_and_tropes",
    "generate_actionable_insights",
    "analyze_asin_intelligence",
    "analyze_category_deepdive",
    "analyze_creator_dossier",
    "build_publisher_dossier",
    "get_bestseller_publishers_radar",
    "build_publisher_share_matrix",
    "analyze_genre_research",
    "GENRE_PRESETS",
    "get_macro_industry_telemetry",
    "get_industry_wire_feed",
    "sync_industry_wire_feed",
    "analyze_telemetry_distillation",
    "distill_creator_to_knowledge",
    "distill_publisher_to_knowledge",
    "list_taxonomy_dimensions",
    "list_taxonomy_tags",
    "search_taxonomy",
    "create_custom_tag",
    "validate_manga_profile",
    "generate_manga_concept",
    "export_profile_markdown",
    "save_manga_genre_profile",
    "get_manga_genre_profile",
]
