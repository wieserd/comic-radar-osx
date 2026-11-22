"""
Comic Radar OS - Publishing, Distribution & Feedback Loop Database Layer (db/db_publishing.py)
Implements Phase 5 of the COMIC OS Publishing Operating System Restructure.
Manages Stage 08:
1. Publishing Packages (Metadata, KDP 7-Keywords, Channels, Pricing).
2. Launch Performance Records (Actuals vs Forecast, Review Sentiment, BSR).
3. Feedback Loop Synthesizer: Feeds commercial performance back into Stage 01 Market Intelligence
   and the Hypothesis & Model Lab.
"""
import sqlite3
import json
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from core.config import WORKSPACE_DB_PATH
from db.db_pipeline import toggle_pipeline_deliverable, update_project_pipeline, save_opportunity_report


def get_connection() -> sqlite3.Connection:
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_publishing_tables():
    """Initializes tables for publishing packages and launch performance records."""
    conn = get_connection()
    c = conn.cursor()

    # 1. Publishing Packages (Stage 08 Deliverable: Finished Package Metadata & Channels)
    c.execute("""
    CREATE TABLE IF NOT EXISTS publishing_packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        package_id TEXT UNIQUE NOT NULL,
        project_slug TEXT UNIQUE NOT NULL,
        asin TEXT DEFAULT '',
        isbn TEXT DEFAULT '',
        publication_title TEXT NOT NULL,
        subtitle TEXT DEFAULT '',
        format TEXT DEFAULT 'Kindle eBook & Paperback',
        list_price REAL DEFAULT 12.99,
        kdp_keywords_json TEXT DEFAULT '[]',
        categories_json TEXT DEFAULT '[]',
        distribution_channels_json TEXT DEFAULT '["Amazon KDP", "IngramSpark", "Webtoon"]',
        launch_date TEXT DEFAULT '',
        status TEXT DEFAULT 'Ready for Launch',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_pub_pkg_slug ON publishing_packages(project_slug)")

    # 2. Launch Performance & Feedback Records (Actuals vs Forecast, Review Sentiment)
    c.execute("""
    CREATE TABLE IF NOT EXISTS launch_performance_records (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        record_id TEXT UNIQUE NOT NULL,
        project_slug TEXT NOT NULL,
        package_id TEXT NOT NULL,
        period_start TEXT DEFAULT '',
        period_end TEXT DEFAULT '',
        units_sold INTEGER DEFAULT 0,
        gross_revenue REAL DEFAULT 0.0,
        net_royalties REAL DEFAULT 0.0,
        peak_bsr INTEGER DEFAULT 0,
        avg_review_rating REAL DEFAULT 0.0,
        review_count INTEGER DEFAULT 0,
        ad_spend REAL DEFAULT 0.0,
        acos_pct REAL DEFAULT 0.0,
        reader_sentiment_notes TEXT DEFAULT '',
        recurring_reader_praise TEXT DEFAULT '',
        recurring_reader_complaints TEXT DEFAULT '',
        forecast_units INTEGER DEFAULT 0,
        forecast_royalties REAL DEFAULT 0.0,
        forecast_variance_pct REAL DEFAULT 0.0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_launch_perf_slug ON launch_performance_records(project_slug)")

    # 3. Ensure competitive_hypotheses table exists for Hypothesis Lab post-mortems
    c.execute("""
    CREATE TABLE IF NOT EXISTS competitive_hypotheses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        model_snapshot_ids_json TEXT DEFAULT '[]',
        target_asin TEXT DEFAULT '',
        rationale TEXT DEFAULT '',
        pricing_hypothesis TEXT DEFAULT '',
        trope_hypothesis TEXT DEFAULT '',
        projected_rank INTEGER DEFAULT 5000,
        retrospective_notes TEXT DEFAULT '',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)

    conn.commit()
    conn.close()


# ============================================================================
# Publishing Packages
# ============================================================================

def save_publishing_package(data: Dict[str, Any]) -> Dict[str, Any]:
    """Upserts a publishing package for a project (Stage 08)."""
    init_publishing_tables()
    slug = data.get("project_slug", "active-series")
    pkg_id = data.get("package_id") or f"pkg-{slug}-{int(datetime.now(timezone.utc).timestamp())}"
    title = data.get("publication_title") or slug.replace("-", " ").title()

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO publishing_packages (
        package_id, project_slug, asin, isbn, publication_title, subtitle,
        format, list_price, kdp_keywords_json, categories_json,
        distribution_channels_json, launch_date, status, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(project_slug) DO UPDATE SET
        package_id=excluded.package_id,
        asin=excluded.asin,
        isbn=excluded.isbn,
        publication_title=excluded.publication_title,
        subtitle=excluded.subtitle,
        format=excluded.format,
        list_price=excluded.list_price,
        kdp_keywords_json=excluded.kdp_keywords_json,
        categories_json=excluded.categories_json,
        distribution_channels_json=excluded.distribution_channels_json,
        launch_date=excluded.launch_date,
        status=excluded.status,
        updated_at=CURRENT_TIMESTAMP
    """, (
        pkg_id, slug,
        data.get("asin", ""),
        data.get("isbn", ""),
        title,
        data.get("subtitle", ""),
        data.get("format", "Kindle eBook & Paperback"),
        float(data.get("list_price", 12.99)),
        json.dumps(data.get("kdp_keywords") or []),
        json.dumps(data.get("categories") or ["Comics & Graphic Novels / Manga / Fantasy"]),
        json.dumps(data.get("distribution_channels") or ["Amazon KDP", "IngramSpark", "Webtoon"]),
        data.get("launch_date", datetime.now(timezone.utc).strftime("%Y-%m-%d")),
        data.get("status", "Ready for Launch")
    ))
    conn.commit()
    conn.close()

    # Complete Stage 08 deliverable: kdp_7_keywords and launch_schedule
    toggle_pipeline_deliverable(slug, 8, "kdp_7_keywords", True)
    toggle_pipeline_deliverable(slug, 8, "launch_schedule", True)

    return get_publishing_package(slug) or {}


def get_publishing_package(slug: str) -> Optional[Dict[str, Any]]:
    """Retrieves publishing package details for a project."""
    init_publishing_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM publishing_packages WHERE project_slug = ?", (slug,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "package_id": r["package_id"],
        "project_slug": r["project_slug"],
        "asin": r["asin"],
        "isbn": r["isbn"],
        "publication_title": r["publication_title"],
        "subtitle": r["subtitle"],
        "format": r["format"],
        "list_price": r["list_price"],
        "kdp_keywords": json.loads(r["kdp_keywords_json"] or "[]"),
        "categories": json.loads(r["categories_json"] or "[]"),
        "distribution_channels": json.loads(r["distribution_channels_json"] or "[]"),
        "launch_date": r["launch_date"],
        "status": r["status"],
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    }


# ============================================================================
# Launch Performance & Feedback Records
# ============================================================================

def save_launch_performance(data: Dict[str, Any]) -> Dict[str, Any]:
    """Records actual sales telemetry and calculates variance against forecasts."""
    init_publishing_tables()
    slug = data.get("project_slug", "active-series")
    rec_id = data.get("record_id") or f"perf-{slug}-{int(datetime.now(timezone.utc).timestamp())}"
    pkg_id = data.get("package_id") or f"pkg-{slug}"

    actual_units = int(data.get("units_sold", 0))
    forecast_units = int(data.get("forecast_units", 0))
    variance_pct = 0.0
    if forecast_units > 0:
        variance_pct = round(((actual_units - forecast_units) / forecast_units) * 100, 2)

    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO launch_performance_records (
        record_id, project_slug, package_id, period_start, period_end,
        units_sold, gross_revenue, net_royalties, peak_bsr, avg_review_rating,
        review_count, ad_spend, acos_pct, reader_sentiment_notes,
        recurring_reader_praise, recurring_reader_complaints,
        forecast_units, forecast_royalties, forecast_variance_pct, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    """, (
        rec_id, slug, pkg_id,
        data.get("period_start", ""),
        data.get("period_end", ""),
        actual_units,
        float(data.get("gross_revenue", 0.0)),
        float(data.get("net_royalties", 0.0)),
        int(data.get("peak_bsr", 0)),
        float(data.get("avg_review_rating", 0.0)),
        int(data.get("review_count", 0)),
        float(data.get("ad_spend", 0.0)),
        float(data.get("acos_pct", 0.0)),
        data.get("reader_sentiment_notes", ""),
        data.get("recurring_reader_praise", ""),
        data.get("recurring_reader_complaints", ""),
        forecast_units,
        float(data.get("forecast_royalties", 0.0)),
        variance_pct
    ))
    conn.commit()
    conn.close()

    return get_launch_performance(rec_id) or {}


def get_launch_performance(record_id: str) -> Optional[Dict[str, Any]]:
    """Retrieves a single launch performance record."""
    init_publishing_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM launch_performance_records WHERE record_id = ?", (record_id,))
    r = c.fetchone()
    conn.close()
    if not r:
        return None
    return {
        "id": r["id"],
        "record_id": r["record_id"],
        "project_slug": r["project_slug"],
        "package_id": r["package_id"],
        "period_start": r["period_start"],
        "period_end": r["period_end"],
        "units_sold": r["units_sold"],
        "gross_revenue": r["gross_revenue"],
        "net_royalties": r["net_royalties"],
        "peak_bsr": r["peak_bsr"],
        "avg_review_rating": r["avg_review_rating"],
        "review_count": r["review_count"],
        "ad_spend": r["ad_spend"],
        "acos_pct": r["acos_pct"],
        "reader_sentiment_notes": r["reader_sentiment_notes"],
        "recurring_reader_praise": r["recurring_reader_praise"],
        "recurring_reader_complaints": r["recurring_reader_complaints"],
        "forecast_units": r["forecast_units"],
        "forecast_royalties": r["forecast_royalties"],
        "forecast_variance_pct": r["forecast_variance_pct"],
        "created_at": r["created_at"],
        "updated_at": r["updated_at"]
    }


def list_launch_performances(slug: str) -> List[Dict[str, Any]]:
    """Lists all performance records for a project."""
    init_publishing_tables()
    conn = get_connection()
    c = conn.cursor()
    c.execute("SELECT record_id FROM launch_performance_records WHERE project_slug = ? ORDER BY id DESC", (slug,))
    rows = c.fetchall()
    conn.close()
    return [get_launch_performance(r["record_id"]) for r in rows if get_launch_performance(r["record_id"])]


# ============================================================================
# The Closed Feedback Loop: Stage 08 ➔ Stage 01 & Hypothesis Lab
# ============================================================================

def trigger_feedback_loop_to_market_intel(
    slug: str,
    performance_data: Dict[str, Any]
) -> Dict[str, Any]:
    """
    Core Phase 5 Success Condition:
    Takes actual launch telemetry and review feedback from Stage 08, and feeds it
    directly back into:
    1. Stage 01 Market Intelligence (creates a high-priority Market Opportunity Report).
    2. Hypothesis & Model Lab (creates an empirical retrospective post-mortem record).
    3. Completes all Stage 08 deliverables (performance_feedback=True) and records the closed loop.
    """
    init_publishing_tables()

    # 1. Save performance record
    perf_record = save_launch_performance(performance_data)

    units = perf_record.get("units_sold", 0)
    royalties = perf_record.get("net_royalties", 0.0)
    praise = perf_record.get("recurring_reader_praise") or "High narrative engagement"
    complaints = perf_record.get("recurring_reader_complaints") or "Pacing in middle volume"
    variance = perf_record.get("forecast_variance_pct", 0.0)

    # 2. Inject Market Opportunity Report into Stage 01 Market Intelligence
    feedback_opp_id = f"feedback-{slug}-{int(datetime.now(timezone.utc).timestamp())}"
    opp_title = f"Empirical Feedback: {slug.replace('-', ' ').title()} Launch Analysis"

    opp_data = {
        "report_id": feedback_opp_id,
        "project_slug": slug,
        "title": opp_title,
        "market": "Amazon US / Kindle Comics (Actual Telemetry)",
        "genre": "Calibrated Market Feedback",
        "subgenre": f"Empirical Launch Outcome ({units} Units Sold)",
        "target_reader": "Verified Active Buyers",
        "demand_indicators": f"Generated ${royalties:,.2f} in royalties with {units} units sold. Variance: {variance}% vs forecast.",
        "competitor_set": f"Internal Benchmark Comp: {slug}",
        "pricing_benchmark": f"${performance_data.get('list_price', 12.99)}",
        "saturation_assessment": "Validated Commercial Footprint",
        "niche_gap": f"Unaddressed reader complaints from actuals: '{complaints}'. Reader praise: '{praise}'.",
        "confidence_score": 98.0,
        "risks": f"Forecast variance was {variance}%. Adjust chapter pacing to eliminate drop-off.",
        "creative_opportunity": f"Sequel / spin-off opportunity addressing: {complaints} while doubling down on {praise}.",
        "evidence": {
            "source": "Stage 08 Actual Launch Telemetry",
            "units_sold": units,
            "net_royalties": royalties,
            "variance_pct": variance,
            "reader_praise": praise,
            "reader_complaints": complaints
        },
        "status": "Feedback Signal"
    }
    saved_opp = save_opportunity_report(opp_data)

    # 3. Inject Retrospective Post-Mortem into Hypothesis & Model Lab
    conn = get_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO competitive_hypotheses (
        title, target_asin, rationale, pricing_hypothesis, trope_hypothesis,
        projected_rank, retrospective_notes, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    """, (
        f"Post-Mortem: {slug.replace('-', ' ').title()} Launch Evaluation",
        performance_data.get("asin", ""),
        f"Actual volume performance vs Stage 04 initial forecast model (Variance: {variance}%).",
        f"Priced at ${performance_data.get('list_price', 12.99)} generating ${royalties:,.2f} net royalty.",
        f"Validated Reader Praises: {praise}.",
        int(perf_record.get("peak_bsr", 5000)),
        f"Empirical Retrospective Learnings: Achieved {units} units. Reader praise: '{praise}'. Reader complaints: '{complaints}'. Forecast variance: {variance}%."
    ))
    hypo_id = c.lastrowid
    conn.commit()
    conn.close()

    # 4. Check off Stage 08 deliverable: performance_feedback
    toggle_pipeline_deliverable(slug, 8, "performance_feedback", True)

    # 5. Record Stage transition history
    pipeline = update_project_pipeline(
        slug=slug,
        stage=8,
        status="Completed",
        action_note=f"Stage 08 ➔ Stage 01: Feedback loop closed! Fed actual launch outcomes ({units} units) back into Market Intelligence & Hypothesis Lab."
    )

    return {
        "success": True,
        "project_slug": slug,
        "performance_record": perf_record,
        "market_opportunity_report": saved_opp,
        "hypothesis_id": hypo_id,
        "pipeline": pipeline,
        "message": f"Closed-loop feedback completed: Launch telemetry for '{slug}' fed into Stage 01 Market Intelligence & Hypothesis Lab."
    }
