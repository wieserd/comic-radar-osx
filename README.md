# ⚡ Comic Radar OS

> **The Strategic Operating System for Comic & Manga Publishers**  
> *Data-driven telemetry, competitive forensics, semantic trope DNA, and print unit economics for Amazon KDP & indie publishing.*

---

## 🧭 Executive Summary

**Comic Radar OS** is a specialized intelligence engine and market decision command center engineered for independent comic creators, manga publishers, graphic novelists, and editorial strategists.

Rather than merely displaying raw bestseller rankings, Comic Radar OS answers the decisive operational question: **"What should you produce, how should you package it, and how should you price it to win?"**

The system counter-engineers Amazon's bestseller corridors across print and digital categories, extracting actionable insights on:
- **Price-point elasticity & margin corridors**
- **First-issue vs. series backlist funnel dynamics**
- **Semantic trope & keyword DNA with IP protection filters**
- **Breakout outliers** (high sales rank with low review barriers)
- **Creator and publisher market-share dossiers**
- **Offset run vs. Print-on-Demand (POD) unit economics**

---

## 🚀 Key Feature Suites

### 1. Market Telemetry (Market Radar)
- **Industry News & Macro Dispatches:** 6 strategic diagnostic panels tracking industry shifts across *Strategic Pivots*, *Catalog Line Expansions*, *Territory & Localization*, *Retail & Distribution*, *Format & Packaging*, and *Demographic Waves*.
- **Category Multi-Matrix Deep-Dives:** Granular subcategory breakdowns covering *Comics & Graphic Novels (Master Category)*, *Graphic Novels & Trade Paperbacks*, *Print Manga*, *Kindle Comics*, *Kindle Manga*, and *Comic Strips*.
- **Genre Research & Trope Matrix:** Benchmark sub-genres (Shonen Battle, Romance, Grimdark Fantasy, Sci-Fi Cyberpunk) with semantic DNA scores, audience expectations, and reader promise attribution.
- **Movers & Shakers:** 24-hour velocity shifts, demand surges, and ranking momentum monitors.

### 2. Competitor Spy (Competitive Intelligence)
- **Publisher Share Matrix:** Real-time market share distribution between Major Legacy Houses (Marvel, DC, Image), Mid-Tier Manga Imprints (Viz, Kodansha, Yen Press), and Independent Self-Publishers.
- **Publisher Deep Dossiers:** 6-card forensic profiles evaluating publisher catalog depth, pricing strategies, release frequency, and market vulnerabilities.
- **Creator Deep Dossiers:** Author and illustrator market analytics, reader sentiment attributions, narrative DNA traits, and multi-format portfolio audits.

### 3. Forensic Analysis & ASIN Intelligence
- **ASIN Intelligence Lab:** Deep forensic dissection of individual bestsellers—including title structure, estimated daily royalties, page count, binding mix, and *Why It Sells* market dynamics.
- **Visual Cover Vault:** Full-resolution cover design analysis, typography hierarchy benchmarks, and color palette forensics across active top-sellers.
- **Forensic Snapshots Hub:** Star, tag, bookmark, and diff historical market moments to measure rank degradation and seasonality.

### 4. Strategy & Portfolio HQ
- **Creator Catalog HQ (My ASIN Tracker):** Track your own published titles against real-time market benchmarks, calculating ranking deltas and sales velocity.
- **Complete Comic Strategy (5 Pillars):** Institutional publishing framework spanning IP definition, production pipelines, retail distribution, Kickstarter funnels, and backlist monetization.
- **Hypothesis & Model Lab:** Formulate, test, and document publishing hypotheses and post-mortems with structured attribution tracking.
- **Concept Blueprints & Idea Vault:** Pre-engineered high-probability comic concepts, loglines, and hook architectures ready for production.

### 5. Finance & Print Economics
- **KDP Profit Matrix:** Dynamic net royalty and margin calculator across paperback, hardcover, and digital formats.
- **Spine & Trim Specs:** KDP cover template dimension calculator based on page count, ink type (Black & White vs. Standard/Premium Color), and paper stock (White vs. Cream).
- **Kickstarter-to-KDP Funnel:** Crowdfunding backer-to-retail conversion engine modeling reward tiers, stretch goals, and transition to Amazon evergreen sales.
- **Batch Cost Simulator:** Unit-cost comparison modeling offset printing runs against Amazon KDP Print-on-Demand margins.

### 6. Creation & Editorial Diagnostics
- **KDP 7-Keyword Lab:** Algorithmic search-term generator producing high-converting long-tail phrases with protected trademark IP (Marvel, Disney, Peanuts, DC) automatically stripped out.
- **Issue Pacing Blueprint:** Standardized 22-page single issue and multi-chapter tankōbon beat sheets for pacing optimization.
- **Production & Asset Checklist:** Pre-flight checklist covering lettering specs, inks, bleeds, and trade dress requirements.

---

## 🎨 UI Architecture: Cyber-Glass Standby HUD

Comic Radar OS operates on a customized, high-contrast **Cyber-Glass HUD** design system:
- **Neutral Standby Launch Canvas:** Starts cleanly on an ambient, radiating radar standby display (`view-standby`) with zero pre-selected items, letting you begin each session in a neutral state.
- **Collapsible Diagnostic Cards:** Strictly structured `.asin-collapsible-section` panels with standard expandable action bars.
- **Fast Dynamic Switching:** Real-time client-side routing decoupled from sequential array indices.
- **Zero Numbering Standards:** Strict semantic nomenclature across files, container IDs, and view routes.

---

## 🛠️ Tech Stack

- **Backend:** Python 3.10+, FastAPI, Starlette, Uvicorn (ASGI)
- **Data Engine:** SQLite 3, NumPy, Pandas, BeautifulSoup4
- **Templating:** Jinja2 (HTML5 modular layouts)
- **Frontend:** Vanilla ES6+ JavaScript, Chart.js, Lucide Icons
- **Design System:** Custom Cyber-Glass CSS (Glassmorphism, Neon Telemetry Palette, CSS Grid)

---

## 📁 Repository Structure

```
.
├── config.py                     # Category definitions, URLs & system config
├── server.py                     # ASGI server entrypoint
├── database.py                   # SQLite schema, indices & database operations
├── scanner.py                    # Amazon bestseller scraper & parser
├── analytics.py                  # Core sales estimation, pricing & NLP extraction
├── category_analytics.py         # Subcategory multi-matrix analytics
├── creator_analytics.py          # Creator dossier intelligence engine
├── publisher_analytics.py        # Publisher share & deep dossier analytics
├── genre_analytics.py            # Genre presets, tropes & semantic DNA
├── industry_news_analytics.py    # Macro industry telemetry & strategy directives
├── portfolio_audit.py            # Personal portfolio benchmark auditor
├── strategy_engine.py            # Strategic publishing directives & blueprints
├── trope_engine.py               # Semantic keyword & trope NLP processor
├── backup.py                     # Safe rolling file backup utility
├── ARCHITECTURE_STANDARDS.md     # Engineering standards & card design rules
├── LICENSE                       # Proprietary and confidential license
├── requirements.txt              # Production Python dependencies
├── .env.example                  # Environment configuration template
│
├── server/                       # FastAPI modular application package
│   ├── __init__.py               # App factory, static mounting & middleware
│   ├── models.py                 # Pydantic request/response schemas
│   ├── utils.py                  # Server serialization helpers
│   └── routes/                   # Modular API routers
│       ├── radar.py              # Telemetry & scan endpoints
│       ├── asin_lab.py           # ASIN Intelligence Lab endpoints
│       ├── creators.py           # Creator dossier endpoints
│       ├── publishers.py         # Publisher dossier endpoints
│       ├── genre_research.py     # Genre research endpoints
│       ├── industry_news.py      # Macro news endpoints
│       ├── catalog.py            # User catalog tracking endpoints
│       ├── snapshots.py          # Forensic snapshots endpoints
│       └── blueprints.py         # Concept blueprints & ideas
│
├── templates/                    # Jinja2 view templates
│   ├── index.html                # Root document shell
│   ├── components/               # Header, sidebar, boot screen, scripts
│   └── views/                    # Individual view panels (1:1 with sidebar)
│
└── static/                       # Client assets
    ├── css/                      # Cyber-glass theme stylesheet
    └── js/                       # Modular ES6 client code
        ├── modules/              # Core routing, calculators, and controllers
        └── sections/             # Autonomous section card registries
```

---

## ⚡ Quickstart Guide

### 1. Prerequisites
- **Python 3.10** or higher
- **pip** and `venv`

### 2. Clone and Setup Environment

```bash
# Clone your private repository
git clone <your-private-repo-url> comic-radar-os
cd comic-radar-os

# Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate      # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Environment Configuration

```bash
# Copy the environment template
cp .env.example .env
```

Edit `.env` to configure your settings (optional):
- `PORT=8000`
- `DEFAULT_PARTNER_TAG=yourtag-20`

### 4. Launch the Server

```bash
python server.py
```

The system will start with hot-reload enabled:
```
============================================================
🚀 COMIC BESTSELLER RADAR - FUTURISTIC BI WEB ENGINE
Access your local dashboard at: http://localhost:8000
============================================================
```

Open your browser to: **[http://localhost:8000](http://localhost:8000)**

---

## 🔒 Security & Data Hygiene

- **Proprietary & Private:** This repository contains proprietary analysis heuristics, scraping engines, and financial models. Do not publish publicly.
- **Database & Secrets:** The `.gitignore` is pre-configured to strictly exclude local database files (`*.db`, `bestsellers.db`), backup files (`.backups/`, `*.bak`), and credentials (`.env`).
- **Amazon Compliance:** Designed for ethical, rate-limited local research and analysis. Includes automatic PartnerNet tag routing and trademark sanitization for KDP account protection.

---

## 📄 License

This software is licensed under a **Proprietary and Confidential Software License**. All rights reserved. See the [LICENSE](LICENSE) file for complete terms.
