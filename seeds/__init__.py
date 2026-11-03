"""
Static knowledge seeds, landmark catalogs, and trope facets.
"""
from seeds.data_seeds_asins import VERIFIED_ASIN_REGISTRY, KNOWN_SERIES_CATALOG
from seeds.data_seeds_creators import LANDMARK_CREATORS
from seeds.data_seeds_publishers import LANDMARK_PUBLISHERS
from seeds.data_seeds_tropes import LANDMARK_TROPES
from seeds.data_seeds_trope_builder import WORK_CREATORS, T, collect
from seeds.data_seeds_trope_facets import (
    TYPES,
    GENRES,
    AUDIENCES,
    CROSS_GENRE,
    SEARCH_WORD_FILTERS,
    normalize_type,
    normalize_genre,
    normalize_audience,
    derive_facets,
)

__all__ = [
    "VERIFIED_ASIN_REGISTRY",
    "KNOWN_SERIES_CATALOG",
    "LANDMARK_CREATORS",
    "LANDMARK_PUBLISHERS",
    "LANDMARK_TROPES",
    "WORK_CREATORS",
    "T",
    "collect",
    "TYPES",
    "GENRES",
    "AUDIENCES",
    "CROSS_GENRE",
    "SEARCH_WORD_FILTERS",
    "normalize_type",
    "normalize_genre",
    "normalize_audience",
    "derive_facets",
]
