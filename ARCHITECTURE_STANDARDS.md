# Comic Radar OS - Architecture & Nomenclature Standards

## 1. Core Principles
1. **1-to-1 Section Mapping:**
   Every user-facing section is identified by a unique `view-<section-name>`.
   Frontend JavaScript for that section resides in an exact matching directory:
   `static/js/sections/<section-name>/`
2. **Cards-Only Gold Standard:**
   Sections follow a unified cards-only hierarchy:
   - Header HUD & Quick Presets Launchpad
   - Holographic KPI Metrics HUD
   - Master Collapse / Expand All Control Bar
   - Pure Diagnostic Collapsible Cards (`.asin-collapsible-section`)
   - Strictly NO arbitrary module numbering ("Module 1", "Module 2") and NO nested sub-tab labyrinths.
3. **Strict Zero-Numbering Semantic Standard:**
   - Card filenames, HTML IDs, and UI titles must NEVER contain numbers (`card1`, `card2`, `module-1`, etc.).
   - Card filenames: strictly `<semantic-slug>.js` (e.g., `stream-velocity.js`, `pricing-corridor.js`).
   - Card container IDs: strictly `sec-<section>-<semantic-slug>` (e.g., `sec-bestseller-stream`, `sec-bestseller-pricing`).
   - Cards are completely autonomous and modular: deleting, re-ordering, or adding a card never breaks any numerical sequence.
4. **Card Registry Architecture:**
   The section orchestrator (`index.js`) maintains an ordered array of card render functions. Re-ordering cards in the UI requires only changing the order in that array.
5. **Strict Line Limit (< 1,000 Lines):**
   Every source file must strictly remain under 1,000 lines. Card files typically range between 50 and 200 lines.
6. **No Direct Git Commits:**
   Repository commits are user-managed. Backups are stored in `.backups/` using `backup.py` (max 4 backups per file).
7. **Master Toolbar Standard (`COLLAPSE + EXPAND`):**
   Section master control bars use sleek, clickable monospace text matching the section title design (`.toolbar-action-text`): `COLLAPSE + EXPAND`. Never use bulky button frames or generic icons for master section collapse/expansion; use `CardTemplates.masterToolbar()`.

---

## 2. Directory Hierarchy

```
static/js/
├── core/                              # Global engine & routing
│   ├── app.js                         # Application boot & data pipeline
│   ├── navigation.js                  # Sidebar navigation, flyouts & view router
│   └── utils.js                       # Shared utilities, escapeHtml, formatters
│
├── shared/                            # Universal UI components
│   ├── asinCard.js                    # Standard 28x28 ASIN card component
│   └── masterToolbar.js               # Standard Collapse/Expand All bar
│
└── sections/                          # 1:1 match to sidebar views
    ├── bestseller-intelligence/       # Replaces legacy dashboard.js
    │   ├── index.js                   # Section boot, HUD KPIs, presets & card registry
    │   └── cards/                     # Pure semantic, non-numbered cards
    │       ├── stream-velocity.js     # Live Bestseller Stream & Chart Velocity
    │       ├── pricing-corridor.js    # Pricing Sweetspot Corridor & Unit Economics
    │       ├── series-onramps.js      # Series Funnel & Volume 1 Onramp Dynamics
    │       ├── trope-heatmap.js       # Trope & Keyword Saturation Heatmap
    │       ├── format-anatomy.js      # Binding Format Anatomy & Packaging Mix
    │       └── breakout-outliers.js   # Breakout Outliers & Vulnerability Targets
    │
    ├── category-deepdives/
    │   ├── index.js
    │   └── cards/
    │       ├── pricing-margins.js
    │       ├── packaging-formats.js
    │       ├── market-vulnerabilities.js
    │       ├── trope-saturation.js
    │       ├── review-barriers.js
    │       └── cross-category-matrix.js
    │
    ├── asin-lab/
    │   ├── index.js
    │   └── cards/
    │       ├── hero-summary.js
    │       ├── creator-footprint.js
    │       ├── reader-sentiment.js
    │       ├── why-it-sells.js
    │       ├── keyword-dna.js
    │       ├── kdp-unit-economics.js
    │       └── direct-comps.js
    │
    ├── creator-dossier/
    │   ├── index.js
    │   ├── radar.js                   # Bestseller Creator Radar
    │   └── cards/
    │       ├── craft-profile.js
    │       ├── community-sentiment.js
    │       ├── why-it-sells.js
    │       ├── creative-dna.js
    │       ├── catalog-anatomy.js
    │       └── emulation-strategy.js
    │
    ├── publisher-dossier/
    │   ├── index.js
    │   ├── radar.js                   # Bestseller Publisher Radar
    │   └── cards/
    │       ├── corporate-profile.js
    │       ├── reader-reputation.js
    │       ├── dominance-breakdown.js
    │       ├── franchise-portfolio.js
    │       ├── catalog-pricing.js
    │       └── counter-playbook.js
    │
    ├── forensic-snapshots/
    │   ├── index.js
    │   └── cards/
    │       ├── snapshot-timeline.js
    │       └── snapshot-delta.js
    │
    └── comic-strategy/
        ├── index.js
        └── cards/
            ├── positioning-canvas.js
            ├── pricing-engine.js
            └── distribution-funnel.js
```

---

## 4. Backend Modular Standard (`server/`)
The server application follows FastAPI's official modular APIRouter layout:
- Root `server.py` (< 20 lines) serves as the backwards-compatible entrypoint: `from server import app`.
- `server/__init__.py`: Application setup, middleware, static/template mounting, and router registration.
- `server/models.py`: All Pydantic request models in one place.
- `server/utils.py`: Shared sanitization and server helpers.
- `server/routes/`: Functional route segregation into dedicated router files (< 200 lines each):
  - `radar.py`: Bestseller scanning, category deep-dives, telemetry data, and CSV export.
  - `asin_lab.py`: ASIN reverse-engineering, KDP calculations, and 5-pillar strategies.
  - `creators.py`: Creator intelligence, author/artist radar, and favorites.
  - `publishers.py`: Publisher radar, dossiers, and favorites.
  - `blueprints.py`: Concept proposals and permanent idea vault.
  - `catalog.py`: Creator Catalog HQ portfolio tracking and live-BSR sync.
  - `snapshots.py`: Forensic snapshot archives, import/export, and hypothesis testing.

- Left borders use standard 4px neon accents:
  - `border-cyan`: Telemetry, active streams, core profiles
  - `border-emerald`: Economics, pricing sweetspots, royalties
  - `border-purple`: Series funnels, volume onramps, DNA attribution
  - `border-amber`: Tropes, keyword mining, market gaps
  - `border-gold`: Packaging anatomy, collector editions, format mix
  - `border-pink`: Breakout outliers, rapid velocity shifts, competitive vulnerabilities
- Action buttons follow the uniform **28px × 28px** square icon standard (`.btn-snapshot-action`).
