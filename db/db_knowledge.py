"""
Comic Radar OS - Curated Knowledge Base Subsystem (db_knowledge.py)
Manages 4 domain-specific institutional intelligence databases in data/:
1. data/knowledge_publishers.db (Publishers, imprints, market share, dominance factors)
2. data/knowledge_creators.db   (Creators, storytelling DNA, division of labor, flagship works)
3. data/knowledge_tropes.db     (Narrative tropes, reader search intent, KDP keywords)
4. data/knowledge_industry.db   (Macro industry news, strategic pivots, market telemetry)

Pre-seeded on boot. Always available immediately, version-controlled with repository.
"""
import sqlite3
import json
import os
import logging
from core.config import (
    DATA_DIR,
    KNOWLEDGE_PUBLISHERS_DB_PATH,
    KNOWLEDGE_CREATORS_DB_PATH,
    KNOWLEDGE_TROPES_DB_PATH,
    KNOWLEDGE_INDUSTRY_DB_PATH,
    KNOWLEDGE_DB_PATH
)

logger = logging.getLogger("comic_radar.knowledge")

TROPE_JSON_FIELDS = ["recommended_pairings", "kdp_keywords", "aliases", "case_studies", "title_signals", "genres"]

def _get_connection(db_path: str):
    if not os.path.exists(DATA_DIR):
        os.makedirs(DATA_DIR, exist_ok=True)
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    return conn

# ----------------- CONNECTION GETTERS -----------------
def get_publishers_connection():
    return _get_connection(KNOWLEDGE_PUBLISHERS_DB_PATH)

def get_creators_connection():
    return _get_connection(KNOWLEDGE_CREATORS_DB_PATH)

def get_tropes_connection():
    return _get_connection(KNOWLEDGE_TROPES_DB_PATH)

def get_industry_connection():
    return _get_connection(KNOWLEDGE_INDUSTRY_DB_PATH)

def get_knowledge_connection():
    """Backwards-compatible connection getter."""
    return get_publishers_connection()

# ----------------- TABLE INITIALIZERS -----------------
def init_publishers_db():
    conn = get_publishers_connection()
    c = conn.cursor()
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
    c.execute("CREATE INDEX IF NOT EXISTS idx_pub_segment ON publishers_knowledge(segment)")
    conn.commit()
    conn.close()

def init_creators_db():
    conn = get_creators_connection()
    c = conn.cursor()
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
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_cr_slug ON creators_knowledge(slug)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_cr_role ON creators_knowledge(primary_role)")
    conn.commit()
    conn.close()

def init_tropes_db():
    conn = get_tropes_connection()
    c = conn.cursor()
    c.execute("""
    CREATE TABLE IF NOT EXISTS tropes_knowledge (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        slug TEXT UNIQUE NOT NULL,
        trope_name TEXT NOT NULL,
        category TEXT NOT NULL,
        narrative_role TEXT,
        buyer_search_intent TEXT,
        frequency_score INTEGER DEFAULT 75,
        kdp_safe INTEGER DEFAULT 1,
        description TEXT,
        blurb_hook_example TEXT,
        recommended_pairings_json TEXT,
        kdp_keywords_json TEXT,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    c.execute("CREATE UNIQUE INDEX IF NOT EXISTS idx_trope_slug ON tropes_knowledge(slug)")
    c.execute("CREATE INDEX IF NOT EXISTS idx_trope_cat ON tropes_knowledge(category)")
    # Trope Dictionary extensions (idempotent migrations)
    existing_cols = {r[1] for r in c.execute("PRAGMA table_info(tropes_knowledge)").fetchall()}
    for col, ddl in [
        ("aliases_json", "TEXT DEFAULT '[]'"),
        ("why_it_pulls", "TEXT DEFAULT ''"),
        ("action_vector", "TEXT DEFAULT ''"),
        ("case_studies_json", "TEXT DEFAULT '[]'"),
        ("title_signals_json", "TEXT DEFAULT '[]'"),
        ("source", "TEXT DEFAULT 'seed'"),
        ("trope_type", "TEXT"),
        ("genres_json", "TEXT"),
        ("audience", "TEXT"),
    ]:
        if col not in existing_cols:
            c.execute(f"ALTER TABLE tropes_knowledge ADD COLUMN {col} {ddl}")
    c.execute("""
    CREATE TABLE IF NOT EXISTS trope_asin_examples (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        trope_slug TEXT NOT NULL,
        asin TEXT NOT NULL,
        title TEXT,
        author TEXT,
        cover_url TEXT,
        best_rank INTEGER,
        source TEXT DEFAULT 'scan',
        source_url TEXT,
        note TEXT,
        last_seen_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(trope_slug, asin)
    )
    """)
    c.execute("CREATE INDEX IF NOT EXISTS idx_trope_ex_slug ON trope_asin_examples(trope_slug)")
    c.execute("""
    CREATE TABLE IF NOT EXISTS trope_duplicate_ignores (
        slug_a TEXT NOT NULL,
        slug_b TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (slug_a, slug_b)
    )
    """)
    c.execute("""
    CREATE TABLE IF NOT EXISTS trope_search_misses (
        term_norm TEXT PRIMARY KEY,
        term TEXT NOT NULL,
        hit_count INTEGER DEFAULT 1,
        status TEXT DEFAULT 'open',
        first_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
    """)
    conn.commit()
    conn.close()

def init_industry_db():
    conn = get_industry_connection()
    c = conn.cursor()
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

def init_knowledge_db():
    """Initializes all 4 knowledge databases."""
    init_publishers_db()
    init_creators_db()
    init_tropes_db()
    init_industry_db()

# ----------------- SEEDING FUNCTIONS -----------------
def seed_publishers_knowledge():
    init_publishers_db()
    try:
        from seeds.data_seeds_publishers import LANDMARK_PUBLISHERS
        conn = get_publishers_connection()
        c = conn.cursor()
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
        conn.commit()
        conn.close()
    except Exception as e:
        logger.warning(f"Publishers knowledge seeding skipped: {e}")

def seed_creators_knowledge():
    init_creators_db()
    try:
        from seeds.data_seeds_creators import LANDMARK_CREATORS
        conn = get_creators_connection()
        c = conn.cursor()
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
                cr.get("publisher_affinity", cr.get("publisher", "Indie")),
                cr.get("tier_badge", cr.get("traction_badge", "Creator")),
                cr.get("signal_type", "GENERAL"),
                cr.get("emulation_feasibility", "MODERATE"),
                cr.get("audience_sentiment", cr.get("sentiment_score", "Positive")),
                cr.get("creator_bio", ""),
                json.dumps(cr.get("tropes", []), ensure_ascii=False),
                json.dumps(cr.get("why_it_sells", []), ensure_ascii=False),
                json.dumps(cr.get("sample_titles", []), ensure_ascii=False),
                json.dumps(cr.get("steal_techniques", []), ensure_ascii=False)
            ))
        conn.commit()
        conn.close()
    except Exception as e:
        logger.warning(f"Creators knowledge seeding skipped: {e}")

def seed_tropes_knowledge():
    init_tropes_db()
    try:
        from seeds.data_seeds_tropes import LANDMARK_TROPES
        from seeds.data_seeds_trope_extensions import NEW_TROPES, TROPE_ENRICHMENTS
        from seeds.data_seeds_trope_facets import SEED_FACETS, derive_facets
        all_seeds = {**LANDMARK_TROPES, **NEW_TROPES}
        all_enrichments = dict(TROPE_ENRICHMENTS)
        import importlib
        for mod_name in ["seeds.data_seeds_tropes_worldbuilding", "seeds.data_seeds_tropes_structure",
                         "seeds.data_seeds_tropes_characters", "seeds.data_seeds_tropes_relationships", "seeds.data_seeds_tropes_extras"]:
            mod = importlib.import_module(mod_name)
            all_seeds.update(mod.TROPES)
            all_enrichments.update(mod.ENRICHMENTS)
        conn = get_tropes_connection()
        c = conn.cursor()
        # User-edited (source='user') and dismissed entries are protected from re-seeding.
        protected = {r[0] for r in c.execute(
            "SELECT slug FROM tropes_knowledge WHERE source IN ('user', 'dismissed')").fetchall()}
        for slug, tr in all_seeds.items():
            if slug in protected:
                continue
            enr = all_enrichments.get(slug, {})
            facets = SEED_FACETS.get(slug) or derive_facets(tr.get("category"), tr.get("narrative_role"),
                                                            tr.get("trope_name"), tr.get("kdp_safe", 1))
            c.execute("""
            INSERT OR REPLACE INTO tropes_knowledge (
                slug, trope_name, category, narrative_role, buyer_search_intent,
                frequency_score, kdp_safe, description, blurb_hook_example,
                recommended_pairings_json, kdp_keywords_json,
                aliases_json, why_it_pulls, action_vector, case_studies_json, title_signals_json,
                trope_type, genres_json, audience, source
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'seed')
            """, (
                slug,
                tr.get("trope_name", slug.title()),
                tr.get("category", "General"),
                tr.get("narrative_role", "Core Engine"),
                tr.get("buyer_search_intent", "Engagement"),
                int(tr.get("frequency_score", 75)),
                int(tr.get("kdp_safe", 1)),
                tr.get("description", ""),
                tr.get("blurb_hook_example", ""),
                json.dumps(tr.get("recommended_pairings", []), ensure_ascii=False),
                json.dumps(tr.get("kdp_keywords", []), ensure_ascii=False),
                json.dumps(enr.get("aliases", []), ensure_ascii=False),
                enr.get("why_it_pulls", ""),
                enr.get("action_vector", ""),
                json.dumps(enr.get("case_studies", []), ensure_ascii=False),
                json.dumps(enr.get("title_signals", []), ensure_ascii=False),
                facets[0], json.dumps(facets[1], ensure_ascii=False), facets[2]
            ))
        conn.commit()
        conn.close()
        backfill_trope_facets()
    except Exception as e:
        logger.warning(f"Tropes knowledge seeding skipped: {e}")


def backfill_trope_facets() -> dict:
    """Fills type/genres/audience only where empty (user, imported, discovered tropes) and applies the
    approved one-time merges. Never overwrites facets that are already set."""
    from seeds.data_seeds_trope_facets import derive_facets
    from seeds.data_trope_facets_user_migration import USER_FACETS, AUTO_MERGES
    conn = get_tropes_connection()
    rows = conn.execute("""SELECT slug, trope_name, category, narrative_role, kdp_safe FROM tropes_knowledge
                           WHERE trope_type IS NULL OR trope_type = '' OR audience IS NULL OR audience = ''""").fetchall()
    for r in rows:
        t, g, a = USER_FACETS.get(r["slug"]) or derive_facets(r["category"], r["narrative_role"], r["trope_name"], r["kdp_safe"])
        conn.execute("""UPDATE tropes_knowledge SET trope_type = COALESCE(NULLIF(trope_type, ''), ?),
                        genres_json = COALESCE(genres_json, ?), audience = COALESCE(NULLIF(audience, ''), ?) WHERE slug = ?""",
                     (t, json.dumps(g, ensure_ascii=False), a, r["slug"]))
    conn.commit()
    pending = [(src, tgt) for src, tgt in AUTO_MERGES.items()
               if conn.execute("SELECT 1 FROM tropes_knowledge WHERE slug = ? AND source = 'user'", (src,)).fetchone()]
    conn.close()
    merged = []
    if pending:
        from db.db_trope_dictionary import merge_trope
        for src, tgt in pending:
            if merge_trope(src, tgt):
                merged.append(src)
    return {"backfilled": len(rows), "merged": merged}

def seed_industry_knowledge():
    init_industry_db()
    try:
        from engines.industry_news_analytics import get_macro_industry_telemetry
        macro = get_macro_industry_telemetry()
        section_map = {
            "strategic_pivots": macro.get("strategic_pivots", []),
            "catalog_expansions": macro.get("catalog_expansions", []),
            "territory_localization": macro.get("territory_localization", []),
            "retail_distribution": macro.get("retail_distribution", []),
            "format_packaging": macro.get("format_packaging", []),
            "demographic_waves": macro.get("demographic_waves", [])
        }
        conn = get_industry_connection()
        c = conn.cursor()
        c.execute("SELECT COUNT(*) FROM industry_news_knowledge")
        if c.fetchone()[0] == 0:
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
            conn.commit()
        conn.close()
    except Exception as e:
        logger.warning(f"Industry news knowledge seeding skipped: {e}")

def migrate_legacy_knowledge_db():
    """
    Migrates any existing tables from the old unified knowledge.db
    into knowledge_publishers.db, knowledge_creators.db, and knowledge_industry.db.
    """
    if not os.path.exists(KNOWLEDGE_DB_PATH):
        return

    try:
        old_conn = sqlite3.connect(KNOWLEDGE_DB_PATH)
        old_conn.row_factory = sqlite3.Row
        old_c = old_conn.cursor()

        old_c.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [r[0] for r in old_c.fetchall()]

        # 1. Publishers
        if "publishers_knowledge" in tables:
            init_publishers_db()
            pub_conn = get_publishers_connection()
            pub_c = pub_conn.cursor()
            old_c.execute("SELECT * FROM publishers_knowledge")
            for r in old_c.fetchall():
                pub_c.execute("""
                INSERT OR IGNORE INTO publishers_knowledge (
                    slug, canonical_name, segment, segment_label, tier_badge,
                    parent_company, dominant_format, median_price, sentiment_score,
                    discussion_velocity, flagship_franchises_json, top_creators_json,
                    kdp_keywords_json, why_they_dominate_json, praise_quotes_json,
                    vulnerabilities_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    r["slug"], r["canonical_name"], r["segment"], r["segment_label"], r["tier_badge"],
                    r["parent_company"], r["dominant_format"], r["median_price"], r["sentiment_score"],
                    r["discussion_velocity"], r["flagship_franchises_json"], r["top_creators_json"],
                    r["kdp_keywords_json"], r["why_they_dominate_json"], r["praise_quotes_json"],
                    r["vulnerabilities_json"]
                ))
            pub_conn.commit()
            pub_conn.close()

        # 2. Creators
        if "creators_knowledge" in tables:
            init_creators_db()
            cr_conn = get_creators_connection()
            cr_c = cr_conn.cursor()
            old_c.execute("SELECT * FROM creators_knowledge")
            for r in old_c.fetchall():
                cr_c.execute("""
                INSERT OR IGNORE INTO creators_knowledge (
                    slug, canonical_name, primary_role, publisher_affinity,
                    tier_badge, signal_type, emulation_feasibility, sentiment_score,
                    bio, storytelling_dna_json, division_of_labor_json,
                    flagship_works_json, strategic_directives_json
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    r["slug"], r["canonical_name"], r["primary_role"], r["publisher_affinity"],
                    r["tier_badge"], r["signal_type"], r["emulation_feasibility"], r["sentiment_score"],
                    r["bio"], r["storytelling_dna_json"], r["division_of_labor_json"],
                    r["flagship_works_json"], r["strategic_directives_json"]
                ))
            cr_conn.commit()
            cr_conn.close()

        # 3. Industry News
        if "industry_news_knowledge" in tables:
            init_industry_db()
            ind_conn = get_industry_connection()
            ind_c = ind_conn.cursor()
            ind_c.execute("SELECT COUNT(*) FROM industry_news_knowledge")
            if ind_c.fetchone()[0] == 0:
                old_c.execute("SELECT * FROM industry_news_knowledge")
                for r in old_c.fetchall():
                    ind_c.execute("""
                    INSERT INTO industry_news_knowledge (
                        section_key, headline, tag, icon, badge_color, impact_score,
                        summary, takeaway, source_name, source_url
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """, (
                        r["section_key"], r["headline"], r["tag"], r["icon"],
                        r["badge_color"], r["impact_score"], r["summary"],
                        r["takeaway"], r["source_name"], r["source_url"]
                    ))
                ind_conn.commit()
            ind_conn.close()

        old_conn.close()
        # Remove legacy knowledge.db after successful migration
        if os.path.exists(KNOWLEDGE_DB_PATH):
            os.remove(KNOWLEDGE_DB_PATH)
        logger.info("Migrated legacy unified knowledge.db to 4 specialized knowledge databases.")
    except Exception as e:
        logger.warning(f"Legacy knowledge.db migration error: {e}")

def seed_knowledge_base():
    """Initializes and seeds all 4 knowledge databases."""
    init_knowledge_db()
    seed_publishers_knowledge()
    seed_creators_knowledge()
    seed_tropes_knowledge()
    seed_industry_knowledge()
    migrate_legacy_knowledge_db()

# ----------------- INTEL RETRIEVAL GETTERS -----------------
def get_publisher_knowledge(slug: str):
    conn = get_publishers_connection()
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
    conn = get_creators_connection()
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

def get_trope_knowledge(slug: str):
    conn = get_tropes_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM tropes_knowledge WHERE LOWER(slug) = LOWER(?)", (slug.strip(),))
    row = c.fetchone()
    conn.close()
    if not row:
        return None
    res = dict(row)
    for field in TROPE_JSON_FIELDS:
        try:
            res[field] = json.loads(res.get(f"{field}_json") or "[]")
        except Exception:
            res[field] = []
    return res

def get_all_tropes_knowledge(category: str = None):
    conn = get_tropes_connection()
    c = conn.cursor()
    if category:
        c.execute("SELECT * FROM tropes_knowledge WHERE LOWER(category) = LOWER(?) ORDER BY frequency_score DESC", (category.strip(),))
    else:
        c.execute("SELECT * FROM tropes_knowledge ORDER BY category ASC, frequency_score DESC")
    rows = c.fetchall()
    conn.close()
    results = []
    for r in rows:
        it = dict(r)
        for field in TROPE_JSON_FIELDS:
            try:
                it[field] = json.loads(it.get(f"{field}_json") or "[]")
            except Exception:
                it[field] = []
        results.append(it)
    return results

def upsert_discovered_trope(slug: str, trope_name: str, category: str, description: str = "", aliases: list = None) -> bool:
    """Registers a trope seen in an ASIN Lab run that is not yet in the dictionary. Never overwrites seeds."""
    conn = get_tropes_connection()
    c = conn.cursor()
    c.execute("SELECT source FROM tropes_knowledge WHERE slug = ?", (slug,))
    row = c.fetchone()
    if row:
        conn.close()
        return False
    from seeds.data_seeds_trope_facets import derive_facets, TEEN
    t_type, _genres, _aud = derive_facets(category, "", trope_name, 1)
    c.execute("""
    INSERT INTO tropes_knowledge (slug, trope_name, category, narrative_role, buyer_search_intent,
        frequency_score, kdp_safe, description, blurb_hook_example, recommended_pairings_json,
        kdp_keywords_json, aliases_json, trope_type, genres_json, audience, source)
    VALUES (?, ?, ?, 'Detected in ASIN Lab', 'Pending Review', 60, 1, ?, '', '[]', '[]', ?, ?, '[]', ?, 'discovered')
    """, (slug, trope_name, category or "Discovered", description or "", json.dumps(aliases or [], ensure_ascii=False),
          t_type, TEEN))
    conn.commit()
    conn.close()
    return True

def upsert_trope_example(trope_slug: str, item: dict, source: str = "scan", note: str = "") -> None:
    """Stores a real ASIN observed for a trope (from scans or ASIN Lab runs). Keeps the best rank seen."""
    asin = (item.get("asin") or "").strip().upper()
    if not asin:
        return
    rank = item.get("rank") if isinstance(item.get("rank"), int) else None
    conn = get_tropes_connection()
    c = conn.cursor()
    c.execute("""
    INSERT INTO trope_asin_examples (trope_slug, asin, title, author, cover_url, best_rank, source, source_url, note, last_seen_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)
    ON CONFLICT(trope_slug, asin) DO UPDATE SET
        title = excluded.title,
        author = COALESCE(NULLIF(excluded.author, ''), trope_asin_examples.author),
        cover_url = COALESCE(NULLIF(excluded.cover_url, ''), trope_asin_examples.cover_url),
        best_rank = CASE WHEN excluded.best_rank IS NOT NULL AND (trope_asin_examples.best_rank IS NULL OR excluded.best_rank < trope_asin_examples.best_rank)
                         THEN excluded.best_rank ELSE trope_asin_examples.best_rank END,
        last_seen_at = CURRENT_TIMESTAMP
    """, (trope_slug, asin, item.get("title", ""), item.get("author", ""),
          item.get("image_url") or item.get("cover_url") or "", rank, source, item.get("url", ""), note))
    conn.commit()
    conn.close()

def get_trope_examples(trope_slug: str, limit: int = 3) -> list:
    conn = get_tropes_connection()
    c = conn.cursor()
    c.execute("""
    SELECT * FROM trope_asin_examples WHERE trope_slug = ?
    ORDER BY CASE WHEN best_rank IS NULL THEN 1 ELSE 0 END, best_rank ASC, last_seen_at DESC LIMIT ?
    """, (trope_slug, limit))
    rows = [dict(r) for r in c.fetchall()]
    conn.close()
    return rows

if __name__ == "__main__":
    seed_knowledge_base()
    print("All 4 knowledge databases initialized and seeded successfully.")
