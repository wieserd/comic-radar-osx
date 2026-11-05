"""
Comic Radar OS - Creative Assets & Screentone Studio API Router (Modular Facade)
server/routes/creative_assets.py
"""

from server.routes.creative import router
from server.routes.creative.schemas import (
    ScreentoneCustomRequest,
    CompositeCustomRequest,
    SavePresetRequest,
    UpdateTagsRequest,
    UploadSvgRequest,
    UpdateSvgMetadataRequest,
    UploadBackgroundRequest,
    UpdateBackgroundMetadataRequest,
)

__all__ = [
    "router",
    "ScreentoneCustomRequest",
    "CompositeCustomRequest",
    "SavePresetRequest",
    "UpdateTagsRequest",
    "UploadSvgRequest",
    "UpdateSvgMetadataRequest",
    "UploadBackgroundRequest",
    "UpdateBackgroundMetadataRequest",
]
