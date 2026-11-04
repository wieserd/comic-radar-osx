"""
Comic Radar OS - Live Server Telemetry & Log Streaming Engine (telemetry_logger.py)
Intercepts Uvicorn, FastAPI, and internal engine logs, buffering them in a ring buffer
and streaming live Server-Sent Events (SSE) to the desktop app's embedded terminal drawer.
"""
import asyncio
import datetime
import logging
import json
import os
import sys
import subprocess
import threading
from collections import deque
from typing import AsyncGenerator
from fastapi import APIRouter
from fastapi.responses import StreamingResponse

router = APIRouter(tags=["System Telemetry"])

# Ring buffer for recent logs (retains last 300 entries for new connections)
LOG_BUFFER = deque(maxlen=300)
SUBSCRIBERS = set()


def _classify_log(msg: str, logger_name: str, level: str) -> str:
    """Classifies log source for UI tag badges."""
    m = msg.lower()
    if "api/" in m or "http" in m or "get " in m or "post " in m:
        return "API"
    if "goodreads" in m or "scrape" in m or "asin" in m or "telemetry" in m:
        return "MINE"
    if "vault" in m or "blueprints" in m or "sqlite" in m or "db" in m:
        return "VAULT"
    if level in ("ERROR", "CRITICAL"):
        return "ERROR"
    if level == "WARNING":
        return "WARN"
    return "SYS"


class DesktopTelemetryHandler(logging.Handler):
    """Logging handler that captures system logs into memory and broadcasts to subscribers."""
    def emit(self, record: logging.LogRecord):
        try:
            msg = self.format(record)
            tag = _classify_log(msg, record.name, record.levelname)
            entry = {
                "id": f"log-{datetime.datetime.now().timestamp()}-{record.created}",
                "time": datetime.datetime.fromtimestamp(record.created).strftime("%H:%M:%S.%f")[:12],
                "level": record.levelname,
                "tag": tag,
                "logger": record.name.split(".")[-1],
                "message": msg
            }
            LOG_BUFFER.append(entry)

            # Broadcast to active SSE async queues
            dead_subs = set()
            for q in list(SUBSCRIBERS):
                try:
                    q.put_nowait(entry)
                except Exception:
                    dead_subs.add(q)
            for d in dead_subs:
                SUBSCRIBERS.discard(d)
        except Exception:
            self.handleError(record)


# Initialize and attach handler
telemetry_handler = DesktopTelemetryHandler()
telemetry_handler.setFormatter(logging.Formatter("%(message)s"))
telemetry_handler.setLevel(logging.INFO)

# Attach to root and uvicorn loggers
root_logger = logging.getLogger()
root_logger.addHandler(telemetry_handler)
logging.getLogger("uvicorn.access").addHandler(telemetry_handler)
logging.getLogger("uvicorn.error").addHandler(telemetry_handler)


def broadcast_custom_event(tag: str, message: str, level: str = "INFO"):
    """Allows internal modules to emit direct telemetry events to the desktop terminal."""
    now = datetime.datetime.now()
    entry = {
        "id": f"log-{now.timestamp()}",
        "time": now.strftime("%H:%M:%S.%f")[:12],
        "level": level,
        "tag": tag,
        "logger": "engine",
        "message": message
    }
    LOG_BUFFER.append(entry)
    for q in list(SUBSCRIBERS):
        try:
            q.put_nowait(entry)
        except Exception:
            SUBSCRIBERS.discard(q)


@router.get("/api/system/logs/history")
async def get_log_history():
    """Returns recent log history on drawer initial mount."""
    return {"success": True, "logs": list(LOG_BUFFER)}


@router.post("/api/system/build-dmg")
async def trigger_build_dmg_endpoint():
    """Triggers the production DMG release builder in a background thread."""
    script_path = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "tools", "build_release.py")

    def _run_build():
        broadcast_custom_event("SYS", "🚀 Starting standalone production DMG packaging pipeline...", "INFO")
        try:
            res = subprocess.Popen(
                [sys.executable, script_path],
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                text=True,
                bufsize=1
            )
            for line in iter(res.stdout.readline, ''):
                if line.strip():
                    broadcast_custom_event("BUILD", line.strip(), "INFO")
            res.stdout.close()
            res.wait()
            if res.returncode == 0:
                broadcast_custom_event("SYS", "✓ Standalone DMG installer generated successfully in dist/!", "INFO")
            else:
                broadcast_custom_event("ERROR", f"Build failed with exit code {res.returncode}", "ERROR")
        except Exception as e:
            broadcast_custom_event("ERROR", f"Build execution error: {str(e)}", "ERROR")

    threading.Thread(target=_run_build, daemon=True).start()
    return {"success": True, "message": "Production DMG packaging started. Check terminal drawer for live build output."}


@router.get("/api/system/logs/stream")
async def stream_server_logs():
    """Streams real-time server responses and logs via Server-Sent Events (SSE)."""
    queue = asyncio.Queue(maxsize=100)
    SUBSCRIBERS.add(queue)

    async def event_generator() -> AsyncGenerator[str, None]:
        try:
            # Send initial sync ping
            yield f"data: {json.dumps({'tag': 'SYS', 'time': datetime.datetime.now().strftime('%H:%M:%S'), 'message': 'Connected to Comic Radar OS Telemetry Core', 'level': 'INFO'})}\n\n"
            while True:
                entry = await queue.get()
                yield f"data: {json.dumps(entry)}\n\n"
        except asyncio.CancelledError:
            SUBSCRIBERS.discard(queue)
            raise
        finally:
            SUBSCRIBERS.discard(queue)

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
