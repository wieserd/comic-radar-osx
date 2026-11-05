"""
Comic Radar OS - Creative Assets Pydantic Request Models
server/routes/creative/schemas.py
"""

from pydantic import BaseModel
from typing import Optional, Dict, Any


class ScreentoneCustomRequest(BaseModel):
    pattern_id: str = "dot_screen_45"
    density: Optional[float] = 0.30
    frequency: Optional[int] = 24
    mode: Optional[str] = "RGBA"   # 'RGBA' or '1'
    size: Optional[int] = 512
    dpi: Optional[int] = 300


class CompositeCustomRequest(BaseModel):
    background: Optional[str] = "black"
    enable_voronoi: Optional[bool] = False
    voronoi_sites: Optional[int] = 55
    voronoi_width: Optional[float] = 3.0
    voronoi_seed: Optional[int] = 12
    enable_lightning: Optional[bool] = False
    lightning_count: Optional[int] = 16
    lightning_width: Optional[float] = 6.0
    lightning_seed: Optional[int] = 44
    enable_starbursts: Optional[bool] = False
    starburst_count: Optional[int] = 12
    starburst_seed: Optional[int] = 88
    enable_speed_lines: Optional[bool] = False
    speed_lines_count: Optional[int] = 120
    speed_lines_seed: Optional[int] = 33
    enable_smoke: Optional[bool] = False
    smoke_threshold: Optional[float] = 0.52
    smoke_seed: Optional[int] = 55
    enable_aura: Optional[bool] = False
    aura_strands: Optional[int] = 140
    aura_seed: Optional[int] = 55
    enable_horror: Optional[bool] = False
    horror_tendrils: Optional[int] = 14
    horror_seed: Optional[int] = 101
    enable_splatter: Optional[bool] = False
    splatter_drops: Optional[int] = 600
    splatter_seed: Optional[int] = 303
    mode: Optional[str] = "RGBA"
    size: Optional[int] = 512
    dpi: Optional[int] = 300


class SavePresetRequest(BaseModel):
    id: Optional[str] = None
    name: str
    category: Optional[str] = "basic_tone"
    pattern_id: str
    density: Optional[float] = 0.30
    frequency: Optional[int] = 24
    mode: Optional[str] = "RGBA"
    compound_config: Optional[Dict[str, Any]] = None
    tags: Optional[str] = ""
    notes: Optional[str] = ""
    preview_data_uri: Optional[str] = ""


class UpdateTagsRequest(BaseModel):
    tags: str


class UploadSvgRequest(BaseModel):
    id: Optional[str] = None
    title: str
    svg_content: str
    category: Optional[str] = "Custom SVG"
    tags: Optional[str] = ""
    author: Optional[str] = "User"
    notes: Optional[str] = ""


class UpdateSvgMetadataRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    author: Optional[str] = None
    tags: Optional[str] = None


class UploadBackgroundRequest(BaseModel):
    id: Optional[str] = None
    title: str
    svg_content: str
    category: Optional[str] = "Urban"
    tags: Optional[str] = ""
    author: Optional[str] = "User"
    notes: Optional[str] = ""


class UpdateBackgroundMetadataRequest(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    author: Optional[str] = None
    tags: Optional[str] = None
