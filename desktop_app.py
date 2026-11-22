"""
Comic Radar OS - Standalone Native Desktop Application Wrapper (desktop_app.py)
Starts the FastAPI server in a background thread, monitors health,
and launches a native macOS WebKit application window (1440x900)
with embedded live server telemetry streaming.
"""
import os
import sys
import time
import socket
import threading
import urllib.request
import webview
import uvicorn
from server import app

BASE_DIR = getattr(sys, '_MEIPASS', os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)


def find_free_port(start_port=8000, max_attempts=20) -> int:
    """Finds an available local port, avoiding collisions."""
    for port in range(start_port, start_port + max_attempts):
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            if s.connect_ex(("127.0.0.1", port)) != 0:
                return port
    return start_port


class BackgroundServer(threading.Thread):
    """Runs Uvicorn in a daemon thread and supports clean termination."""
    def __init__(self, host: str, port: int):
        super().__init__(daemon=True)
        self.host = host
        self.port = port
        self.server = None

    def run(self):
        config = uvicorn.Config(
            app,
            host=self.host,
            port=self.port,
            log_level="info",
            access_log=True
        )
        self.server = uvicorn.Server(config)
        self.server.run()

    def stop(self):
        if self.server:
            self.server.should_exit = True


def wait_for_server(url: str, timeout: float = 3.5) -> bool:
    """Waits until the FastAPI backend returns HTTP 200 before launching WebKit."""
    start_time = time.time()
    while time.time() - start_time < timeout:
        try:
            with urllib.request.urlopen(url, timeout=0.8) as resp:
                if resp.status == 200:
                    return True
        except Exception:
            time.sleep(0.15)
    return False


def main():
    host = "127.0.0.1"
    port = find_free_port(8000)
    server_url = f"http://{host}:{port}"

    print(f"\n[Desktop Launcher] Initializing Comic Radar OS on {server_url}...")

    # 1. Start Server Thread
    server_thread = BackgroundServer(host, port)
    server_thread.start()

    # 2. Wait for server readiness
    ready = wait_for_server(f"{server_url}/api/system/logs/history")
    if not ready:
        print("[Desktop Launcher] Warning: Health check timed out, attempting window launch anyway...")
    else:
        print(f"[Desktop Launcher] Server online and responsive on {server_url}.")

    # 3. Create Native macOS WebKit Window (1400 x 880) with native zoom enabled
    window = webview.create_window(
        title="Comic-OS | Bestseller Intelligence",
        url=server_url,
        width=1400,
        height=880,
        min_size=(960, 600),
        background_color="#08080a",
        text_select=True,
        zoomable=True,
        confirm_close=False
    )

    def on_closed():
        print("[Desktop Launcher] Window closed. Stopping background server...")
        server_thread.stop()

    window.events.closed += on_closed

    # 4. Start GUI event loop
    print("[Desktop Launcher] Starting native WebKit window...")
    webview.start(debug=False)
    print("[Desktop Launcher] Desktop session ended cleanly.")


if __name__ == "__main__":
    main()
