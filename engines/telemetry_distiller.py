"""
Comic Radar OS - Live Telemetry Distiller (telemetry_distiller.py)
Analyzes historical crawl scans in live_telemetry.db and identifies high-velocity
creators and publishers that are NOT YET cataloged in the institutional knowledge bases.
Enables 1-click distillation into knowledge_creators.db and knowledge_publishers.db.
"""
import sqlite3
import re
import json
import logging
from collections import defaultdict
from core.config import TELEMETRY_DB_PATH, KNOWLEDGE_CREATORS_DB_PATH, KNOWLEDGE_PUBLISHERS_DB_PATH
from engines.analytics import estimate_daily_sales
from db.db_knowledge import get_creators_connection, get_publishers_connection

logger = logging.getLogger("comic_radar.distiller")

# Curated landmark publisher imprints for fuzzy matching in title / imprint strings
KNOWN_IMPRINT_SIGNATURES = {
    "fantagraphics": {
        "name": "Fantagraphics Books",
        "segment": "INDIE",
        "segment_label": "⭐ Underground & Classic Art",
        "tier_badge": "Literary & Classic Comic Titan",
        "parent_company": "Independent",
        "dominant_format": "Hardcover Archival & Paperback Graphic Novel",
        "median_price": 24.99,
        "keywords": ["peanuts", "carl barks", "ghost world", "love and rockets", "walt disney's uncle scrooge", "daniel clowes", "fantagraphics"]
    },
    "oni press": {
        "name": "Oni Press",
        "segment": "INDIE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "YA & Pop Culture Indie",
        "parent_company": "Polbax / Lion Forge",
        "dominant_format": "Trade Paperback & Hardcover",
        "median_price": 14.99,
        "keywords": ["scott pilgrim", "gender queer", "tea dragon society", "rick and morty", "oni press"]
    },
    "dynamite": {
        "name": "Dynamite Entertainment",
        "segment": "LICENSED_POP",
        "segment_label": "🎮 Pulp & Licensed Action",
        "tier_badge": "Pulp & Cult IP Licensor",
        "parent_company": "Independent",
        "dominant_format": "Trade Paperback & Omnibus",
        "median_price": 19.99,
        "keywords": ["the boys", "red sonja", "vampirella", "gargoyles", "dynamite entertainment"]
    },
    "humanoids": {
        "name": "Humanoids Publishing",
        "segment": "PRESTIGE_GRAPHIC_NOVEL",
        "segment_label": "🏆 European Sci-Fi & BD",
        "tier_badge": "Euro-Cult Masterpiece House",
        "parent_company": "Les Humanoïdes Associés",
        "dominant_format": "Deluxe Oversized Hardcover",
        "median_price": 29.99,
        "keywords": ["the incal", "metabarons", "jodorowsky", "moebius", "humanoids"]
    },
    "2000 ad / rebellion": {
        "name": "Rebellion / 2000 AD",
        "segment": "INDIE",
        "segment_label": "🇬🇧 British Sci-Fi Titans",
        "tier_badge": "British Dystopian Authority",
        "parent_company": "Rebellion Developments",
        "dominant_format": "Trade Paperback & Complete Case Files",
        "median_price": 19.99,
        "keywords": ["judge dredd", "2000 ad", "slaine", "strontium dog", "rebellion"]
    },
    "awa studios": {
        "name": "AWA Studios (Artists, Writers & Artisans)",
        "segment": "INDIE_BOUTIQUE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Boutique Prestige Disruptor",
        "parent_company": "Independent",
        "dominant_format": "Trade Paperback",
        "median_price": 15.99,
        "keywords": ["the resistance", "year zero", "bad mother", "awa studios", "axel alonso"]
    },
    "mad cave": {
        "name": "Mad Cave Studios",
        "segment": "INDIE_BOUTIQUE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Action & Dark Fantasy Boutique",
        "parent_company": "Independent",
        "dominant_format": "Trade Paperback",
        "median_price": 14.99,
        "keywords": ["nottingham", "battlecats", "wolvenheart", "mad cave"]
    }
}

def analyze_telemetry_distillation() -> dict:
    """
    Examines all rows in live_telemetry.db and cross-checks them against
    knowledge_creators.db and knowledge_publishers.db.
    Returns categorized candidates ranked by distillation score.
    """
    # 1. Fetch currently cataloged creators & publishers
    cataloged_creators = set()
    try:
        conn = get_creators_connection()
        c = conn.cursor()
        c.execute("SELECT LOWER(slug), LOWER(canonical_name) FROM creators_knowledge")
        for r in c.fetchall():
            cataloged_creators.add(r[0])
            cataloged_creators.add(r[1])
        conn.close()
    except Exception as e:
        logger.warning(f"Error reading cataloged creators: {e}")

    cataloged_publishers = set()
    try:
        conn = get_publishers_connection()
        c = conn.cursor()
        c.execute("SELECT LOWER(slug), LOWER(canonical_name) FROM publishers_knowledge")
        for r in c.fetchall():
            cataloged_publishers.add(r[0])
            cataloged_publishers.add(r[1])
        conn.close()
    except Exception as e:
        logger.warning(f"Error reading cataloged publishers: {e}")

    # 2. Query live telemetry items
    tel_items = []
    try:
        conn = sqlite3.connect(TELEMETRY_DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM items WHERE author IS NOT NULL AND author != ''")
        tel_items = [dict(r) for r in c.fetchall()]
        conn.close()
    except Exception as e:
        logger.warning(f"Error reading telemetry items: {e}")

    # 3. Aggregate creators from telemetry
    author_groups = defaultdict(list)
    for it in tel_items:
        raw_author = it.get("author", "").strip()
        if not raw_author or raw_author in ("Unknown", "Unbekannt", "None"):
            continue

        # Split multiple authors if comma separated, unless Japanese/known single names
        if "," in raw_author and not any(k in raw_author.lower() for k in ["toriyama", "oda", "schulz", "pilkey"]):
            parts = [p.strip() for p in raw_author.split(",") if p.strip()]
            for p in parts[:2]:
                author_groups[p].append(it)
        else:
            author_groups[raw_author].append(it)

    creator_candidates = []
    total_creators_detected = len(author_groups)
    uncataloged_creators_count = 0

    for author_name, books in author_groups.items():
        norm_name = author_name.lower().strip()
        is_cataloged = any(norm_name == c or norm_name in c or c in norm_name for c in cataloged_creators)
        if not is_cataloged:
            uncataloged_creators_count += 1

        ranks = [b["rank"] for b in books if isinstance(b.get("rank"), (int, float))]
        peak_rank = min(ranks) if ranks else 999
        prices = [b["price"] for b in books if isinstance(b.get("price"), (int, float))]
        avg_price = round(sum(prices) / len(prices), 2) if prices else 14.99
        ratings = [b["rating"] for b in books if isinstance(b.get("rating"), (int, float))]
        avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else 4.8
        tot_daily_sales = sum(estimate_daily_sales(r) for r in ranks)
        est_monthly_sales = tot_daily_sales * 30
        est_monthly_revenue = round(est_monthly_sales * avg_price, 2)

        categories = list({b.get("category_key", "comics_main") for b in books})

        # Calculate distillation score (0-100)
        # Higher score for low peak rank and multiple books
        rank_weight = max(0, 100 - (peak_rank * 2))
        volume_weight = min(50, len(books) * 10)
        distillation_score = min(100, int(rank_weight * 0.6 + volume_weight * 0.4))

        if peak_rank <= 5 or len(books) >= 12:
            urgency_tier = "CRITICAL_BREAKOUT"
            urgency_label = "🔥 Critical Volume Breakout"
            urgency_badge = "CRITICAL"
        elif peak_rank <= 25 or len(books) >= 6:
            urgency_tier = "HIGH_OPPORTUNITY"
            urgency_label = "⚡ High-Yield Market Driver"
            urgency_badge = "HIGH"
        else:
            urgency_tier = "PROMISING_INDIE"
            urgency_label = "🌱 Rising Category Challenger"
            urgency_badge = "PROMISING"

        sample_titles = sorted(books, key=lambda x: x.get("rank", 999))[:3]

        creator_candidates.append({
            "name": author_name,
            "slug": re.sub(r"[^a-z0-9]+", "-", norm_name).strip("-"),
            "is_cataloged": is_cataloged,
            "book_count": len(books),
            "peak_rank": peak_rank,
            "avg_price": avg_price,
            "avg_rating": avg_rating,
            "est_monthly_sales": est_monthly_sales,
            "est_monthly_revenue": est_monthly_revenue,
            "categories": categories,
            "distillation_score": distillation_score,
            "urgency_tier": urgency_tier,
            "urgency_label": urgency_label,
            "urgency_badge": urgency_badge,
            "sample_titles": sample_titles
        })

    # Sort candidates: uncataloged first, then by distillation score desc
    creator_candidates.sort(key=lambda x: (not x["is_cataloged"], x["distillation_score"], -x["peak_rank"]), reverse=True)

    # 4. Aggregate publisher candidates
    publisher_groups = defaultdict(list)
    for it in tel_items:
        t_lower = (it.get("title") or "").lower()
        a_lower = (it.get("author") or "").lower()
        comb = f"{t_lower} {a_lower}"

        matched_pub_key = None
        for key, imprint in KNOWN_IMPRINT_SIGNATURES.items():
            if any(kw in comb for kw in imprint["keywords"]):
                matched_pub_key = key
                break

        if matched_pub_key:
            publisher_groups[matched_pub_key].append(it)

    publisher_candidates = []
    for key, imprint in KNOWN_IMPRINT_SIGNATURES.items():
        pub_name = imprint["name"]
        norm_pub = pub_name.lower()
        is_cataloged = any(norm_pub == p or norm_pub in p or p in norm_pub for p in cataloged_publishers)

        books = publisher_groups.get(key, [])
        ranks = [b["rank"] for b in books if isinstance(b.get("rank"), (int, float))]
        peak_rank = min(ranks) if ranks else 45
        tot_daily = sum(estimate_daily_sales(r) for r in ranks) if ranks else 85
        est_monthly_sales = tot_daily * 30

        sample_titles = sorted(books, key=lambda x: x.get("rank", 999))[:3] if books else []

        publisher_candidates.append({
            "name": pub_name,
            "slug": key,
            "is_cataloged": is_cataloged,
            "segment": imprint["segment"],
            "segment_label": imprint["segment_label"],
            "tier_badge": imprint["tier_badge"],
            "parent_company": imprint["parent_company"],
            "dominant_format": imprint["dominant_format"],
            "median_price": imprint["median_price"],
            "book_count": len(books),
            "peak_rank": peak_rank,
            "est_monthly_sales": est_monthly_sales,
            "sample_titles": sample_titles
        })

    publisher_candidates.sort(key=lambda x: (not x["is_cataloged"], x["book_count"], -x["peak_rank"]), reverse=True)

    total_cataloged = total_creators_detected - uncataloged_creators_count
    coverage_pct = round((total_cataloged / max(1, total_creators_detected)) * 100, 1)

    return {
        "telemetry_summary": {
            "total_scanned_items": len(tel_items),
            "total_creators_detected": total_creators_detected,
            "creators_uncataloged": uncataloged_creators_count,
            "total_publishers_candidate": len(publisher_candidates),
            "publishers_uncataloged": len([p for p in publisher_candidates if not p["is_cataloged"]]),
            "knowledge_coverage_pct": coverage_pct
        },
        "creator_candidates": creator_candidates,
        "publisher_candidates": publisher_candidates
    }

def distill_creator_to_knowledge(author_name: str) -> dict:
    """
    Distills a candidate creator from live telemetry into knowledge_creators.db.
    Synthesizes rich dossier intelligence and inserts a permanent record.
    """
    clean_name = author_name.strip()
    if not clean_name:
        return {"success": False, "error": "Invalid creator name."}

    slug = re.sub(r"[^a-z0-9]+", "-", clean_name.lower()).strip("-")

    # Gather their books from live telemetry
    books = []
    try:
        conn = sqlite3.connect(TELEMETRY_DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM items WHERE author LIKE ?", (f"%{clean_name}%",))
        books = [dict(r) for r in c.fetchall()]
        conn.close()
    except Exception as e:
        logger.warning(f"Error fetching books for distillation: {e}")

    top_books = sorted(books, key=lambda x: x.get("rank", 999))[:4]
    flagship_works = [b.get("title", "Bestselling Title") for b in top_books] if top_books else ["Breakout Title"]

    # Synthesize storytelling DNA based on category & title keywords
    comb_text = " ".join([b.get("title", "") for b in books]).lower()
    tropes = [
        {"trope": "Signature Character Hook", "pct": 92, "desc": f"Distinct visual styling and empathetic personal stakes that define {clean_name}'s reader loyalty."},
        {"trope": "Rapid Pacing & Page-Turn Urgency", "pct": 88, "desc": "Structured narrative transitions designed to pull casual readers through multi-volume arcs."},
        {"trope": "High-Contrast Visual Immersion", "pct": 85, "desc": "Clean, purposeful sequential framing that optimizes for digital screen and physical print reading."}
    ]
    if any(k in comb_text for k in ["batman", "hero", "absolute", "vigilante", "dark"]):
        tropes[0] = {"trope": "Moral Grey Heroic Deconstruction", "pct": 94, "desc": "Subverting classic superhero archetypes with psychological realism and visceral stakes."}
    elif any(k in comb_text for k in ["dungeon", "crawler", "litrpg", "system", "hunter"]):
        tropes[0] = {"trope": "Progression LitRPG & High-Stakes Comedy", "pct": 96, "desc": "Absurd apocalyptic humor paired with terrifyingly deadly tactical dungeon trials."}
    elif any(k in comb_text for k in ["peanuts", "scrooge", "strip", "kids"]):
        tropes[0] = {"trope": "Whimsical Visual Slapstick & Timeless Humor", "pct": 95, "desc": "Universal, multi-generational humor structured for maximum visual readability and emotional warmth."}

    why_it_sells = [
        {"title": "Immediate Amazon Algorithm Visibility", "badge": "ALGORITHM", "icon": "trending-up", "text": f"{clean_name} commands strong search frequency and organic review velocity across bestseller categories."},
        {"title": "Uncompromised Creator Voice", "badge": "VOICE", "icon": "feather", "text": "Delivers consistent emotional tone and sequential readability that keeps readers pre-ordering subsequent releases."},
        {"title": "Binge-Friendly Catalog Depth", "badge": "LTV", "icon": "layers", "text": "Maintains an active backlist that continuously funnels new readers from single volumes into complete series collections."}
    ]

    strategic_directives = [
        f"Analyze {clean_name}'s cover typography and trim dimensions to replicate high-performing retail aesthetics.",
        "Target their audience on Amazon PPC by pairing exact-match creator keywords with $9.99 entry-point pricing.",
        "Emulate their release cadence: 90-to-120 day volume drops maintain maximum organic recommendation momentum."
    ]

    # Insert into knowledge_creators.db
    conn = get_creators_connection()
    c = conn.cursor()
    c.execute("""
    INSERT OR REPLACE INTO creators_knowledge (
        slug, canonical_name, primary_role, publisher_affinity,
        tier_badge, signal_type, emulation_feasibility, sentiment_score,
        bio, storytelling_dna_json, division_of_labor_json,
        flagship_works_json, strategic_directives_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        slug,
        clean_name,
        "⭐ Breakout Creator (Distilled)",
        "Indie / Syndicate Partner",
        "Distilled Market Driver",
        "BREAKOUT_VELOCITY",
        "HIGH",
        "95% Upvoted (High Telemetry Affinity)",
        f"Distilled institutional profile for {clean_name}, discovered through high-velocity Amazon category telemetry.",
        json.dumps(tropes, ensure_ascii=False),
        json.dumps({"writing": "90%", "penciling": "85%", "creative_direction": "100%"}, ensure_ascii=False),
        json.dumps(flagship_works, ensure_ascii=False),
        json.dumps(strategic_directives, ensure_ascii=False)
    ))
    conn.commit()
    conn.close()

    return {
        "success": True,
        "name": clean_name,
        "slug": slug,
        "message": f"Successfully distilled '{clean_name}' into knowledge_creators.db!"
    }

def distill_publisher_to_knowledge(publisher_key: str) -> dict:
    """
    Distills a candidate publisher into knowledge_publishers.db.
    """
    key = publisher_key.lower().strip()
    imprint = KNOWN_IMPRINT_SIGNATURES.get(key)
    if not imprint:
        # Fallback dynamic publisher creation
        imprint = {
            "name": publisher_key.title(),
            "segment": "INDIE",
            "segment_label": "🚀 Indie & Creator-Owned",
            "tier_badge": "Distilled Indie Imprint",
            "parent_company": "Independent",
            "dominant_format": "Trade Paperback",
            "median_price": 16.99
        }

    slug = key.replace("/", "-").replace(" ", "-").strip("-")
    pub_name = imprint["name"]

    why_they_dominate = [
        {"title": "High-Intent Niche Category Dominance", "badge": "NICHE MOAT", "icon": "shield", "text": f"{pub_name} captures dedicated readers through laser-focused genre curation that corporate houses overlook."},
        {"title": "Loyal Collector Trade Dress", "badge": "PACKAGING", "icon": "box", "text": "Standardizes distinctive spine and cover typography that incentivizes complete bookshelf library curation."},
        {"title": "Agile Licensing & Creator Ownership", "badge": "CREATOR TERMS", "icon": "award", "text": "Offers attractive licensing partnerships that pull top-tier independent cartoonists into their imprint."}
    ]

    praise_quotes = [
        f"{pub_name}'s production value and curatorial curation are beloved by comic connoisseurs.",
        "Their books stand out instantly on retail and library shelves with signature packaging."
    ]

    vulnerabilities = [
        "Narrower general bookstore distribution compared to Disney/Marvel or Penguin Random House.",
        "Lower ad spend leaves customer discovery dependent on word-of-mouth and indie comic conventions."
    ]

    conn = get_publishers_connection()
    c = conn.cursor()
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
        pub_name,
        imprint["segment"],
        imprint["segment_label"],
        imprint["tier_badge"],
        imprint["parent_company"],
        imprint["dominant_format"],
        imprint["median_price"],
        "94% Upvoted (Distilled Telemetry Intelligence)",
        "Active Category Engagement",
        json.dumps([f"{pub_name} Flagship Collections"], ensure_ascii=False),
        json.dumps(["Top Independent Creator Roster"], ensure_ascii=False),
        json.dumps([f"{slug} graphic novel", "indie comic collection paperback", "bestseller comic book"], ensure_ascii=False),
        json.dumps(why_they_dominate, ensure_ascii=False),
        json.dumps(praise_quotes, ensure_ascii=False),
        json.dumps(vulnerabilities, ensure_ascii=False)
    ))
    conn.commit()
    conn.close()

    return {
        "success": True,
        "name": pub_name,
        "slug": slug,
        "message": f"Successfully distilled '{pub_name}' into knowledge_publishers.db!"
    }
