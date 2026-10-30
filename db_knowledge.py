"""
Comic Radar OS - Curated Knowledge Base Database Engine (db_knowledge.py)
Stores institutional intelligence in knowledge.db:
- Landmark Publishers (ownership, flagships, imprints, 'Why They Dominate')
- Landmark Creators (storytelling DNA, Reddit sentiment, division of labor)
- Genre Tropes & Reader Expectations (semantic keywords, sub-genres)
- Macro Industry News & Structural Telemetry

Pre-seeded on boot. Always available immediately, even on a fresh git clone.
"""
import sqlite3
import json
from config import KNOWLEDGE_DB_PATH

def get_knowledge_connection():
    conn = sqlite3.connect(KNOWLEDGE_DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_knowledge_db():
    conn = get_knowledge_connection()
    c = conn.cursor()

    # 1. Landmark Publishers Wiki
    c.execute("""
    CREATE TABLE IF NOT EXISTS publishers_knowledge (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        canonical_name TEXT NOT NULL,
        segment TEXT NOT NULL,
        segment_label TEXT,
        tier_badge TEXT,
        parent_company TEXT,
        dominant_format TEXT,
        median_price REAL,
        sentiment_score TEXT,
        discussion_velocity TEXT,
        flagship_franchises_json TEXT,
        top_creators_json TEXT,
        kdp_keywords_json TEXT,
        why_they_dominate_json TEXT,
        praise_quotes_json TEXT,
        vulnerabilities_json TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_pub_slug ON publishers_knowledge(slug)")

    # 2. Landmark Creators Wiki
    c.execute("""
    CREATE TABLE IF NOT EXISTS creators_knowledge (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        canonical_name TEXT NOT NULL,
        primary_role TEXT,
        publisher_affinity TEXT,
        tier_badge TEXT,
        signal_type TEXT,
        emulation_feasibility TEXT,
        sentiment_score TEXT,
        bio TEXT,
        storytelling_dna_json TEXT,
        division_of_labor_json TEXT,
        flagship_works_json TEXT,
        strategic_directives_json TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_creator_slug ON creators_knowledge(slug)")

    # 3. Macro Industry News & Directives
    c.execute("""
    CREATE TABLE IF NOT EXISTS industry_news_knowledge (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        section_key TEXT NOT NULL,
        headline TEXT NOT NULL,
        tag TEXT,
        icon TEXT,
        badge_color TEXT,
        impact_score TEXT,
        summary TEXT,
        takeaway TEXT,
        source_name TEXT,
        source_url TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_news_section ON industry_news_knowledge(section_key)")

    conn.commit()
    conn.close()

def seed_knowledge_base():
    """Seeds the knowledge base tables from the curated analytics engines."""
    init_knowledge_db()
    conn = get_knowledge_connection()
    c = conn.cursor()

    # Seed Publishers if empty
    c.execute("SELECT COUNT(*) FROM publishers_knowledge")
    if c.fetchone()[0] == 0:
        try:
            from publisher_analytics import LANDMARK_PUBLISHERS
            for slug, pub in LANDMARK_PUBLISHERS.items():
                c.execute("""
                INSERT OR REPLACE INTO publishers_knowledge (
                    slug, canonical_name, segment, segment_label, tier_badge,
                    parent_company, dominant_format, median_price, sentiment_score,
                    discussion_velocity, flagship_franchises_json, top_creators_json,
                    kdp_keywords_json, why_they_dominate_json, praise_quotes_json,
                    vulnerabilities_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    slug,
                    pub.get("canonical_name", slug.title()),
                    pub.get("segment", "INDIE"),
                    pub.get("segment_label", ""),
                    pub.get("tier_badge", "Publisher"),
                    pub.get("parent_company", "Independent"),
                    pub.get("dominant_format", "Trade Paperback"),
                    float(pub.get("median_price", 14.99)),
                    pub.get("sentiment_score", "Neutral"),
                    pub.get("discussion_velocity", "Moderate"),
                    json.dumps(pub.get("flagship_franchises", []), ensure_ascii=False),
                    json.dumps(pub.get("top_creators", []), ensure_ascii=False),
                    json.dumps(pub.get("kdp_keywords", []), ensure_ascii=False),
                    json.dumps(pub.get("why_they_dominate", []), ensure_ascii=False),
                    json.dumps(pub.get("praise_quotes", []), ensure_ascii=False),
                    json.dumps(pub.get("vulnerabilities", []), ensure_ascii=False)
                ))
        except Exception:
            pass

    # Seed Creators if empty
    c.execute("SELECT COUNT(*) FROM creators_knowledge")
    if c.fetchone()[0] == 0:
        try:
            from creator_analytics import LANDMARK_CREATORS
            for slug, cr in LANDMARK_CREATORS.items():
                c.execute("""
                INSERT OR REPLACE INTO creators_knowledge (
                    slug, canonical_name, primary_role, publisher_affinity,
                    tier_badge, signal_type, emulation_feasibility, sentiment_score,
                    bio, storytelling_dna_json, division_of_labor_json,
                    flagship_works_json, strategic_directives_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    slug,
                    cr.get("canonical_name", slug.title()),
                    cr.get("primary_role", "Creator"),
                    cr.get("publisher_affinity", "Indie"),
                    cr.get("tier_badge", "Creator"),
                    cr.get("signal_type", "GENERAL"),
                    cr.get("emulation_feasibility", "MODERATE"),
                    cr.get("audience_sentiment", "Positive"),
                    cr.get("creator_bio", ""),
                    json.dumps(cr.get("storytelling_dna", []), ensure_ascii=False),
                    json.dumps(cr.get("division_of_labor", {}), ensure_ascii=False),
                    json.dumps(cr.get("flagship_works", []), ensure_ascii=False),
                    json.dumps(cr.get("strategic_directives", []), ensure_ascii=False)
                ))
        except Exception:
            pass

    # Seed Industry News if empty
    c.execute("SELECT COUNT(*) FROM industry_news_knowledge")
    if c.fetchone()[0] == 0:
        try:
            from industry_news_analytics import get_macro_industry_telemetry
            macro = get_macro_industry_telemetry()
            section_map = {
                "strategic_pivots": macro.get("strategic_pivots", []),
                "catalog_expansions": macro.get("catalog_expansions", []),
                "territory_localization": macro.get("territory_localization", []),
                "retail_distribution": macro.get("retail_distribution", []),
                "format_packaging": macro.get("format_packaging", []),
                "demographic_waves": macro.get("demographic_waves", [])
            }
            for sec_key, items in section_map.items():
                for it in items:
                    c.execute("""
                    INSERT INTO industry_news_knowledge (
                        section_key, headline, tag, icon, badge_color, impact_score,
                        summary, takeaway, source_name, source_url
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        sec_key,
                        it.get("headline", ""),
                        it.get("tag", ""),
                        it.get("icon", ""),
                        it.get("badge_color", ""),
                        it.get("impact_score", ""),
                        it.get("summary", ""),
                        it.get("takeaway", ""),
                        it.get("source_name", ""),
                        it.get("source_url", "")
                    ))
        except Exception:
            pass

    conn.commit()
    conn.close()

def get_publisher_knowledge(slug: str):
    conn = get_knowledge_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM publishers_knowledge WHERE LOWER(slug) = LOWER(?)", (slug.strip(),))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    res = dict(row)
    for field in ["flagship_franchises", "top_creators", "kdp_keywords", "why_they_dominate", "praise_quotes", "vulnerabilities"]:
        try:
            res[field] = json.loads(res.get(f"{field}_json") or "[]")
        except Exception:
            res[field] = []
    return res

def get_creator_knowledge(slug: str):
    conn = get_knowledge_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM creators_knowledge WHERE LOWER(slug) = LOWER(?)", (slug.strip(),))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    res = dict(row)
    for field in ["storytelling_dna", "division_of_labor", "flagship_works", "strategic_directives"]:
        try:
            res[field] = json.loads(res.get(f"{field}_json") or "[]")
        except Exception:
            res[field] = []
    return res
