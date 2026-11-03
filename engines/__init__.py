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
from engines.genre_analytics import analyze_genre_research, GENRE_PRESETS
from engines.industry_news_analytics import get_macro_industry_telemetry
from engines.telemetry_distiller import (
    analyze_telemetry_distillation,
    distill_creator_to_knowledge,
    distill_publisher_to_knowledge,
)

from engines.concept_forge import (
    get_forge_trope_catalog,
    synthesize_concept_playbook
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
    "analyze_genre_research",
    "GENRE_PRESETS",
    "get_macro_industry_telemetry",
    "analyze_telemetry_distillation",
    "distill_creator_to_knowledge",
    "distill_publisher_to_knowledge",
]
