"""
Telemetry Distiller REST Routes (server/routes/distiller.py)
Enables scanning live telemetry for breakout creators/publishers and
distilling them into institutional knowledge databases.
"""
from fastapi import APIRouter
from fastapi.responses import JSONResponse
from engines.telemetry_distiller import (
    analyze_telemetry_distillation,
    distill_creator_to_knowledge,
    distill_publisher_to_knowledge
)
from server.models import DistillCreatorRequest, DistillPublisherRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Telemetry Distiller"])

@router.get("/api/distiller/candidates")
async def get_distiller_candidates():
    """
    Returns prioritized candidate creators and publishers detected in historical
    scans that are not yet cataloged in institutional knowledge databases.
    """
    result = analyze_telemetry_distillation()
    return sanitize_for_json({
        "success": True,
        **result
    })

@router.post("/api/distiller/distill-creator")
async def post_distill_creator(req: DistillCreatorRequest):
    """
    Distills an uncataloged creator into knowledge_creators.db.
    """
    if not req.name or not req.name.strip():
        return JSONResponse(status_code=400, content={"success": False, "error": "Creator name is required."})
    result = distill_creator_to_knowledge(req.name.strip())
    return sanitize_for_json(result)

@router.post("/api/distiller/distill-publisher")
async def post_distill_publisher(req: DistillPublisherRequest):
    """
    Distills an uncataloged publisher into knowledge_publishers.db.
    """
    if not req.key or not req.key.strip():
        return JSONResponse(status_code=400, content={"success": False, "error": "Publisher key is required."})
    result = distill_publisher_to_knowledge(req.key.strip())
    return sanitize_for_json(result)
