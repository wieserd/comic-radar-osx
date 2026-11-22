# ⚡ Quickstart & Packaging Guide

> **Part of Comic-OS Documentation**  
> [⬅️ Return to Table of Contents](../README.md)

---

## 1. Local Development Quickstart

### Prerequisites
* **Python 3.10** or higher
* Standard `pip` package manager

### Installation

```bash
# Clone the repository
git clone https://github.com/wieserd/comic-radar-osx.git
cd comic-radar-osx

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Launch Modes

#### Option A: Native Desktop App Mode (Recommended)
Launches the background FastAPI server automatically and opens the native macOS WebKit application window:
```bash
python3 desktop_app.py
```

#### Option B: Web Server Mode
Launches the FastAPI server directly for browser-based development:
```bash
python3 server.py
```
Then navigate to: **[http://localhost:8000](http://localhost:8000)**

---

## 2. Packaging Standalone macOS `.app` & `.dmg`

Comic-OS includes a one-click compilation pipeline that bundles the entire runtime, Python dependencies, SQLite databases, templates, and UI assets into a standalone native application.

To build the release:
```bash
python3 tools/build_release.py
```

### Build Pipeline Output
Upon completion, the build artifacts are available in `dist/`:
1. **`dist/Comic-OS.app`** — Standalone macOS app bundle.
2. **`dist/Comic-OS-2.0.0.dmg`** — Drag-and-drop single-file DMG installer with `/Applications` shortcut.

### Zero End-User Dependencies
Recipients of `Comic-OS.app` or the DMG installer do **not** need Python, Git, or terminal knowledge installed. User data automatically persists to `~/Library/Application Support/Comic-OS/` on first launch.
