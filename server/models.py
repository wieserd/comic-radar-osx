"""
Pydantic Request & Data Models for Comic Bestseller Radar API.
"""
from pydantic import BaseModel

class ScanRequest(BaseModel):
    category_key: str = "comics_main"
    pages: int = 2
    partner_tag: str = ""

class KDPCalculateRequest(BaseModel):
    list_price: float = 14.99
    page_count: int = 160
    color_mode: str = "Standard Color"
    binding: str = "Paperback"

class AsinAnalyzeRequest(BaseModel):
    asin: str
    partner_tag: str = ""
    stealth_fallback: bool = True

class ComicStrategyRequest(BaseModel):
    asin: str
    intel: dict = None
    partner_tag: str = ""

class FavoriteBlueprintRequest(BaseModel):
    id: int

class ArchiveBlueprintRequest(BaseModel):
    category_key: str = "custom_strategy"
    blueprints: list = []

class MatrixGenerateRequest(BaseModel):
    category_key: str = "manga"
    badge: str = "PERMUTATION MATRIX"
    tags: str = ""
    format_name: str = 'Paperback (5" x 7.5" Manga Tankobon), B&W, 192 Pages'
    price: str = "$12.99"
    est_royalty: str = "$4.19 Net Royalty / Copy"
    target_velocity: str = "Rank 30–60 (~40–70 copies/day)"
    strategy: str = "Serialize chapters digitally, then drop physical volume on Amazon KDP."
    protagonists: list = []
    incidents: list = []
    twists: list = []
    save_to_vault: bool = True

class MyBookAddRequest(BaseModel):
    asin: str
    notes: str = ""

class MyBookNotesRequest(BaseModel):
    asin: str
    notes: str

class ForensicSnapshotRequest(BaseModel):
    asin: str
    title: str = ""
    author: str = ""
    format: str = ""
    price: float = 0.0
    bsr_rank: int = 0
    rating: float = 0.0
    reviews_count: int = 0
    image_url: str = ""
    url: str = ""
    full_report: dict = {}
    notes: str = ""

class SnapshotNotesRequest(BaseModel):
    notes: str

class CreatorFavoriteToggleRequest(BaseModel):
    name: str
    primary_role: str = "Creator"
    publisher: str = ""

class PublisherFavoriteToggleRequest(BaseModel):
    name: str
    category: str = "Comic"
    tier: str = "Major"

class DistillCreatorRequest(BaseModel):
    name: str

class DistillPublisherRequest(BaseModel):
    key: str
