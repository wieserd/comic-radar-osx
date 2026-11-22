# 🛠️ Tech Stack & Architecture

> **Part of Comic-OS Documentation**  
> [⬅️ Return to Table of Contents](../README.md)

---

## Technology Stack

* **Backend Framework:** Python 3.10+, FastAPI, Starlette, Uvicorn (ASGI)
* **Desktop Runtime:** macOS WebKit via `pywebview` with native cocoa windowing
* **Database Engine:** SQLite 3 (Modular database topology)
* **Scraping & Data Extraction:** BeautifulSoup4, Requests, Regex Checksum Validators
* **Templating:** Jinja2 (HTML5 modular layouts)
* **Frontend Architecture:** Vanilla ES6+ JavaScript (Strictly modular, zero bundle dependencies, all files < 860 lines), Chart.js, Lucide Icons
* **Packaging Pipeline:** PyInstaller spec (`ComicRadarOS.spec`), macOS `.app` bundle builder, and compressed DMG disk image generator

---

## Directory Layout

```
.
├── desktop_app.py                    # Standalone desktop application launcher
├── server.py                         # Web ASGI server entrypoint
├── requirements.txt                  # Python dependencies
├── ARCHITECTURE_STANDARDS.md         # Engineering & code quality standards
│
├── core/                             # Core configuration & constants
│   └── config.py                     # Category definitions, paths & system settings
│
├── db/                               # SQLite database abstraction layer
│   ├── database.py                   # Unified database facade & migration
│   ├── db_series_bible.py            # Series Bible & project CRUD
│   ├── db_trope_dictionary.py        # Trope dictionary persistence
│   ├── db_workspace.py               # User workspace management
│   ├── db_production.py              # Production & checklist persistence
│   └── db_publishing.py              # KDP profit & funnel models
│
├── server/                           # FastAPI application package
│   ├── __init__.py                   # App factory, static mounting & router registration
│   ├── models.py                     # Pydantic request/response schemas
│   └── routes/                       # REST API route controllers
│       ├── asin_lab.py               # ASIN multi-channel analysis endpoints
│       ├── series_bible.py           # Series Bible, covers & AI synthesis
│       ├── trope_dictionary.py       # Trope dictionary CRUD & search
│       ├── catalog.py                # Creator portfolio tracking
│       ├── radar.py                  # Category scanner endpoints
│       ├── creators.py               # Creator dossier endpoints
│       └── publishers.py             # Publisher dossier endpoints
│
├── engines/                          # Business intelligence engines
│   ├── series_bible_engine.py        # 11-module narrative synthesis
│   ├── trope_engine.py               # Semantic keyword & trope NLP processor
│   └── strategy_engine.py            # Publishing directives & blueprints
│
├── templates/                        # Jinja2 view templates
│   ├── index.html                    # Root single-page application shell
│   ├── components/                   # Reusable UI components (header, sidebar, modals, etc.)
│   └── views/                        # View panels (market, series bible, storyboards, etc.)
│
├── static/                           # Client static assets
│   ├── css/                          # Onyx black & milk glass stylesheets
│   └── js/
│       ├── modules/                  # Decomposed modular controllers
│       │   ├── gamificationEngine.js # Studio XP, streak & trophy system
│       │   ├── zoomManager.js        # Viewport zoom & shortcut controller
│       │   ├── projectManager.js     # Project vault & switcher
│       │   ├── navigation.js         # Workflow pipeline routing
│       │   └── ...
│       └── sections/                 # 1:1 Section view controllers
│
├── tools/                            # Developer & packaging tools
│   ├── ComicRadarOS.spec             # PyInstaller packaging spec
│   ├── build_release.py              # Automated release compiler
│   └── package_dmg.sh                # Single-file DMG disk image generator
│
└── README/                           # Modular documentation suite
    ├── 01_executive_summary.md
    ├── 02_features_and_suites.md
    ├── 03_narrative_architecture.md
    ├── 04_infrastructure_and_data.md
    ├── 05_design_and_ui.md
    ├── 06_tech_stack_and_structure.md
    ├── 07_quickstart_and_packaging.md
    └── 08_security_and_license.md
```
