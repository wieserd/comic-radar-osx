"""
Business Intelligence, KDP Profit Engine & Comic Blueprint Generator.
All English output for futuristic UI.
Modular Architecture: Re-exports domain subsystems for 100% backward compatibility.
"""
import re
import math
import pandas as pd
from tropes.trope_engine import extract_semantic_asin_dna

# 1. KDP Economics & Publishing Metadata Subsystem
from engines.kdp_economics import (
    COMIC_STOPWORDS,
    MAJOR_PUBLISHERS,
    TRADEMARK_PROTECTED_TERMS,
    is_trademark_protected,
    calculate_kdp_royalty,
    calculate_offset_print_cost,
    calculate_publishing_economics,
    detect_publisher_category,
    detect_volume_info,
    estimate_daily_sales,
)
from engines.bsr_sales_model import calculate_empirical_sales_velocity

# 2. Community & Creator Qualitative Intelligence Subsystem
from engines.community_intel import (
    analyze_creator_footprint,
    extract_reddit_community_intel,
    extract_goodreads_intel,
)

# 3. Comic Blueprint Generator Subsystem
from engines.blueprint_engine import (
    generate_comic_blueprints,
)

# 4. Portfolio Audit Diagnostic Subsystem
from engines.portfolio_audit import (
    audit_personal_portfolio,
)

# 5. Strategic Attack Vectors & Language Edition Subsystems
from engines.strategy_engine import generate_strategic_attack_vectors
from engines.edition_resolver import resolve_language_editions, is_manga_title


def evaluate_opportunity(row: pd.Series) -> list:
    tags = []
    rank = row.get("rank") or 999
    reviews = row.get("reviews_count")
    rating = row.get("rating")
    price = row.get("price")
    vol_type = row.get("volume_type")
    pub_cat = row.get("pub_category")

    if rank <= 35 and (reviews is not None and reviews < 150):
        tags.append("Breakout Hit")
    elif rank <= 60 and (reviews is not None and reviews < 80):
        tags.append("Rapid Mover")

    if pub_cat and "Indie" in pub_cat and rank <= 40:
        tags.append("Indie Benchmark")

    if rank <= 50 and (rating is not None and rating < 4.3):
        tags.append("Frustrated Demand")

    if rank <= 40 and (price is not None and price >= 24.99):
        tags.append("Premium Pricing")

    if vol_type == "Volume 1":
        tags.append("Reader Onramp")

    return tags


def extract_keywords_and_tropes(df: pd.DataFrame, top_n: int = 30, filter_trademarks: bool = False) -> pd.DataFrame:
    if df.empty or "title" not in df.columns:
        return pd.DataFrame()

    words_data = {}

    for _, row in df.iterrows():
        title = str(row["title"])
        rank = row["rank"] if pd.notnull(row["rank"]) else 100
        sales = row.get("est_daily_sales", 15)
        price = row.get("price") or 12.99
        rev = sales * price

        clean = re.sub(r"[^\w\s]", " ", title.lower())
        tokens = [w.strip() for w in clean.split() if len(w.strip()) > 2 and w.strip() not in COMIC_STOPWORDS]

        phrases = list(tokens)
        for i in range(len(tokens) - 1):
            two_gram = f"{tokens[i]} {tokens[i+1]}"
            phrases.append(two_gram)

        for phrase in phrases:
            if phrase.isdigit():
                continue
            
            # Check trademark status
            is_tm = is_trademark_protected(phrase)
            if filter_trademarks and is_tm:
                continue

            if phrase not in words_data:
                words_data[phrase] = {
                    "count": 0,
                    "ranks": [],
                    "total_est_revenue": 0.0,
                    "is_trademark": is_tm
                }
            words_data[phrase]["count"] += 1
            words_data[phrase]["ranks"].append(rank)
            words_data[phrase]["total_est_revenue"] += rev

    results = []
    for word, data in words_data.items():
        if data["count"] >= 2:
            avg_rank = sum(data["ranks"]) / len(data["ranks"])
            results.append({
                "keyword": word.title(),
                "count": data["count"],
                "avg_rank": round(avg_rank, 1),
                "est_daily_revenue": round(data["total_est_revenue"], 2),
                "is_trademark": data["is_trademark"]
            })

    if not results:
        return pd.DataFrame()

    res_df = pd.DataFrame(results)
    return res_df.sort_values(by=["count", "avg_rank"], ascending=[False, True]).head(top_n)


def generate_actionable_insights(df: pd.DataFrame, category_name: str) -> dict:
    if df.empty:
        return {}

    total_books = len(df)
    
    vol_counts = df["volume_type"].value_counts().to_dict()
    vol1_count = vol_counts.get("Volume 1", 0)
    vol1_pct = round((vol1_count / total_books) * 100, 1) if total_books else 0
    sequel_count = vol_counts.get("Sequel", 0)
    sequel_pct = round((sequel_count / total_books) * 100, 1) if total_books else 0
    standalone_count = vol_counts.get("Standalone", 0)
    standalone_pct = round((standalone_count / total_books) * 100, 1) if total_books else 0

    prices = df["price"].dropna()
    p25 = prices.quantile(0.25) if not prices.empty else 11.99
    p50 = prices.median() if not prices.empty else 14.99
    p75 = prices.quantile(0.75) if not prices.empty else 19.99

    top20_prices = df[df["rank"] <= 20]["price"].dropna()
    top20_median = top20_prices.median() if not top20_prices.empty else p50

    format_counts = df[df["format"] != "Unbekannt"]["format"].value_counts() if "format" in df.columns else pd.Series()
    dominant_format = format_counts.index[0] if not format_counts.empty else "Paperback"
    dominant_format_pct = round((format_counts.iloc[0] / total_books) * 100, 1) if not format_counts.empty else 0

    if "pub_category" in df.columns:
        indie_count = df[df["pub_category"].str.contains("Indie", na=False)].shape[0]
    else:
        indie_count = 0
    indie_pct = round((indie_count / total_books) * 100, 1) if total_books else 0

    breakouts = df[df["opp_tags"].apply(lambda tags: "Breakout Hit" in tags)] if "opp_tags" in df.columns else pd.DataFrame()
    frustrated = df[df["opp_tags"].apply(lambda tags: "Frustrated Demand" in tags)] if "opp_tags" in df.columns else pd.DataFrame()

    actions = [
        {
            "topic": "Series Funnel Dynamic (Volume 1 Onramp)",
            "status": f"{vol1_pct}% New Reader Onramps",
            "badge": "HIGH MOMENTUM" if vol1_pct >= 20 else "ESTABLISHED FANBASES",
            "text": f"**{vol1_pct}% of the bestsellers are Volume 1 entries!** The market is aggressively absorbing new IP. Focus on a high-converting first volume with an irresistible visual hook." if vol1_pct >= 20 else f"**{sequel_pct}% of the chart is dominated by sequels** (Vol. 2+). Established fan loyalty controls rankings. Build an email list or Kickstarter audience before launching on Amazon."
        },
        {
            "topic": "Pricing Sweetspot Corridor",
            "status": f"${p25:.2f} – ${p75:.2f}",
            "badge": f"MEDIAN ${top20_median:.2f}",
            "text": f"The golden pricing corridor is **${p25:.2f} to ${p75:.2f}** with Top 20 titles clustering at **${top20_median:.2f}**. Pricing an indie graphic novel between $13.99 and $15.99 maximizes conversion velocity while preserving healthy KDP margins."
        },
        {
            "topic": "Publisher vs. Indie Opportunity",
            "status": f"{indie_pct}% Indie / Small Press",
            "badge": "VIABLE NICHE" if indie_pct >= 15 else "HERO FRANCHISE DOMINANCE",
            "text": f"**{indie_count} of {total_books} titles ({indie_pct}%)** represent independent or creator-owned publishing. Readers in this category buy the concept and art, not corporate logos."
        }
    ]

    return {
        "vol1_pct": vol1_pct,
        "sequel_pct": sequel_pct,
        "standalone_pct": standalone_pct,
        "price_sweetspot": f"${p25:.2f} – ${p75:.2f}",
        "top20_median_price": f"${top20_median:.2f}",
        "dominant_format": dominant_format,
        "dominant_format_pct": dominant_format_pct,
        "indie_pct": indie_pct,
        "breakout_count": len(breakouts),
        "frustrated_count": len(frustrated),
        "actions": actions
    }


def analyze_asin_intelligence(product: dict, database_items: list = None, series_telemetry: dict = None) -> dict:
    """
    Reverse-engineers why a specific ASIN sells well, extracts its keyword DNA,
    identifies similar bestsellers/comps, and computes unit economics.
    """
    title = product.get("title", "")
    author = product.get("author", "Unknown")
    price = float(product.get("price") or 14.99)
    pages = int(product.get("page_count") or 160)
    rating = float(product.get("rating") or 4.5)
    reviews = int(product.get("reviews_count") or 0)
    bsr = product.get("bsr_rank") or 50
    blurb = product.get("blurb", "")
    fmt = product.get("format", "Paperback")

    # 1. Why It Sells Diagnostic
    why_it_sells = []

    # Factor A: Pricing Position
    if price <= 12.99:
        why_it_sells.append({
            "title": "Frictionless Impulse Pricing",
            "badge": "COMPETITIVE ADVANTAGE",
            "icon": "dollar-sign",
            "text": f"Priced at an impulse-friendly **${price:.2f}** ({fmt}). Bypasses consumer overthinking and lowers barrier for speculative first-time readers.",
            "what_to_do": {
                "strategy": "Impulse Parity & Perceived Value Stacking",
                "explanation": "Match the sub-$13 corridor to eliminate purchase hesitation. Win conversion by delivering higher perceived physical value: bundle a 16-page bonus sketchbook, creator commentary, or a prologue short story."
            }
        })
    elif price <= 18.99:
        why_it_sells.append({
            "title": "Sweetspot Category Standard",
            "badge": "MAINSTREAM PRICING",
            "icon": "tag",
            "text": f"Priced at standard category pricing **${price:.2f}** ({fmt}). Readers view this as fair market value for a full-length graphic novel.",
            "what_to_do": {
                "strategy": "Tactical Sweetspot Defense & Production Upgrades",
                "explanation": "Anchor your list price between $14.99–$16.99. Invest unit production margin into tangible finishing upgrades (spot UV cover, foil titles, or French flaps) so your book visually outclasses standard trades on shelves."
            }
        })
    else:
        why_it_sells.append({
            "title": "Premium Connoisseur Moat",
            "badge": "HIGH-TICKET MARGIN",
            "icon": "gem",
            "text": f"Priced at a premium **${price:.2f}** ({fmt}). The publisher is capturing collectors and diehard fans who value physical prestige over discount pricing.",
            "what_to_do": {
                "strategy": "Prestige Deluxe Framing & Collector Exclusivity",
                "explanation": "Do not discount against prestige editions. Match their $24.99+ price point with an oversized trim (e.g. 7.25\" x 10.875\"), 120gsm woodfree stock, or hardcover case-wrap to capture dedicated collector margins."
            }
        })

    # Factor B: Series Funnel Role
    vol_info = detect_volume_info(title)
    tracked_count = series_telemetry.get("tracked_volume_count", 1) if series_telemetry else 1
    est_ltv = series_telemetry.get("estimated_series_ltv", 0.0) if series_telemetry else 0.0
    ltv_msg = f" ({tracked_count} backlist volumes cataloged • ${est_ltv:.2f} sequential series LTV)" if tracked_count > 1 else ""

    if vol_info["type"] in ("Volume 1", "Band 1"):
        why_it_sells.append({
            "title": "Franchise Onramp Funnel",
            "badge": "READER DISCOVERY MAGNET",
            "icon": "log-in",
            "text": f"This is a **Volume 1 entry point**{ltv_msg}. It benefits from Amazon's recommendation engine pushing new IP to readers finishing other series, creating an organic pipeline of new buyers into an active multi-volume backlist.",
            "what_to_do": {
                "strategy": "Entry-Point Acquisition & Instant Backlist Bridge",
                "explanation": "Treat Volume 1 as your primary customer acquisition engine. Bid aggressively on competing franchise Volume 1 keywords, and place an instant 1-click pre-order QR link and 5-page cliffhanger preview for Volume 2 on the final page."
            }
        })
    elif vol_info["type"] in ("Sequel", "Folgeband"):
        why_it_sells.append({
            "title": "Compounded Fanbase Retention",
            "badge": "HIGH LTV AUDIENCE",
            "icon": "lock",
            "text": f"As a continuation volume ({vol_info['label']}{ltv_msg}), its rank is driven by an existing, dedicated reader base that buys automatically on launch day with near-zero acquisition cost.",
            "what_to_do": {
                "strategy": "Sequel Intercept & Backlist Interception",
                "explanation": "Avoid frontal competition on their launch day. Instead, run Amazon Sponsored Product ads targeting this specific continuation volume's detail page to offer your Volume 1 to readers hungry for their next binge."
            }
        })
    elif vol_info["type"] == "Omnibus":
        why_it_sells.append({
            "title": "High-Value Collector Omnibus",
            "badge": "PRESTIGE BINGE-READ VALUE",
            "icon": "layers",
            "text": "Collected multi-issue compendium or multi-volume omnibus offering massive page-count value for committed binge-readers and collectors.",
            "what_to_do": {
                "strategy": "Compendium Packaging & Value-Density Marketing",
                "explanation": "Bundle your first 3 story arcs or 12 single issues into a 300+ page omnibus. Emphasize price-per-page value in your subtitle and A+ content to attract readers looking for complete, immersive binge experiences."
            }
        })
    else:
        why_it_sells.append({
            "title": "Self-Contained Accessibility",
            "badge": "STANDALONE GRAPHIC NOVEL",
            "icon": "book-open",
            "text": "Requires zero prior reading commitment. Casual book club members and mainstream gift buyers gravitate heavily toward complete, standalone story arcs.",
            "what_to_do": {
                "strategy": "Zero-Friction Standalone Positioning",
                "explanation": "Prominently print 'A Complete Standalone Graphic Novel' on your front cover and subtitle. Target casual readers, comic book clubs, and gift lists who actively filter out long multi-year series commitments."
            }
        })

    # Factor C: Social Proof & Sentiment
    if reviews >= 500 and rating >= 4.5:
        why_it_sells.append({
            "title": "Unassailable Algorithmic Moat",
            "badge": "ALGO-PROOF AUTHORITY",
            "icon": "star",
            "text": f"With **{reviews:,} reviews** and a **{rating:.1f}/5.0 rating**, Amazon's A9 search algorithm treats this book as an authoritative category anchor, consistently surfacing it in 'Customers Also Bought'.",
            "what_to_do": {
                "strategy": "Longtail Trope Flanking Attack",
                "explanation": "Do not fight their primary head keyword where their 500+ review moat dominates search rank. Target longtail sub-trope combinations (e.g. 'enemies to lovers martial arts manga') to capture high-intent readers where review volume is secondary."
            }
        })
    elif reviews < 150:
        why_it_sells.append({
            "title": "Viral Concept / High-Velocity Breakout",
            "badge": "OPPORTUNITY SIGNAL",
            "icon": "flame",
            "text": f"Ranking high despite only having **{reviews} reviews**! This proves the **visual hook, cover artwork, and premise** are exceptionally strong and converting without relying on legacy reviews.",
            "what_to_do": {
                "strategy": "Rapid Concept Emulation & Packaging Mirroring",
                "explanation": "Deconstruct their cover layout, typography contrast, and blurb hook immediately. High ranking with low review count is the ultimate proof of unmet market hunger—deploy a counterpart title before category saturation sets in."
            }
        })
    else:
        why_it_sells.append({
            "title": "Stable Organic Authority",
            "badge": "HEALTHY SOCIAL PROOF",
            "icon": "bar-chart-2",
            "text": f"Balanced review equity ({reviews:,} reviews at {rating:.1f}/5.0 rating) ensuring steady rank stability and ongoing baseline sales velocity.",
            "what_to_do": {
                "strategy": "Pre-Launch ARC Campaign & Review Acceleration",
                "explanation": "Mobilize an Advance Review Copy (ARC) team of 50–75 niche comic reviewers before launch day. Crossing the 100-review milestone within 30 days is the algorithmic tipping point for Amazon organic auto-recommendations."
            }
        })

    # 2. Extract Semantic Trope & KDP 7-Slot Keyword DNA Engine
    text_corpus = f"{title} {blurb}".lower()
    semantic_dna = extract_semantic_asin_dna(
        title=title,
        blurb=blurb,
        format_val=fmt,
        author=author
    )
    keyword_dna = semantic_dna.get("kdp_keywords", [])
    story_tropes = semantic_dna.get("tropes", [])
    primary_hook = semantic_dna.get("primary_hook", "Sequential Art Narrative")

    # 3. Dual-Track Unit Economics (Traditional Publisher Offset Benchmark vs. KDP POD Indie Alternative)
    text_corpus = f"{title} {blurb} {author}".lower()
    publisher_str = product.get("publisher", "")
    is_manga = is_manga_title(title=title, author=author, publisher=publisher_str) or any(k in text_corpus for k in ["manga", "tankobon", "shonen", "seinen", "shojo"])
    
    if is_manga:
        # Manga is standard Black & White interior unless explicitly specified
        is_color = bool(re.search(r'\b(full[- ]color|in color|all[- ]color|color edition)\b', text_corpus))
    else:
        # Western graphic novels and comic collections are standard full color unless B&W specified
        is_color = not bool(re.search(r'\b(black & white|black and white|b&w|monochrome)\b', text_corpus))

    publishing_econ = calculate_publishing_economics(
        list_price=price,
        page_count=pages,
        is_manga=is_manga,
        is_color=is_color,
        binding=fmt
    )
    
    # Estimate sales velocity from mathematically calibrated empirical BSR curve
    cat_key = "manga" if is_manga else ("kindle_comics" if "kindle" in fmt.lower() else "comics_main")
    rev_count = int(product.get("reviews_count", 0) or 0)
    velocity_model = calculate_empirical_sales_velocity(bsr, category_key=cat_key, reviews_count=rev_count)
    daily_units = int(round(velocity_model["est_daily_units"]))
    daily_revenue = round(daily_units * price, 2)

    pub_offset = publishing_econ["publisher_offset"]
    kdp_pod = publishing_econ["kdp_pod"]

    daily_publisher_net = round(daily_units * pub_offset["publisher_net_margin"], 2)
    monthly_publisher_net = round(daily_publisher_net * 30, 2)

    daily_kdp_royalty = round(daily_units * kdp_pod["unit_royalty"], 2)
    monthly_kdp_royalty = round(daily_kdp_royalty * 30, 2)

    kdp_summary = {
        # Active benchmark metrics (defaults to Commercial Publisher Offset)
        "benchmark": "publisher_offset",
        "print_cost": pub_offset["unit_print_cost"],
        "unit_royalty": pub_offset["publisher_net_margin"],
        "margin_pct": pub_offset["publisher_margin_pct"],
        "min_list_price": round(pub_offset["unit_print_cost"] * 2.5, 2),
        "est_daily_units": daily_units,
        "est_daily_revenue": daily_revenue,
        "est_monthly_royalty": monthly_publisher_net,
        "velocity_model": velocity_model,
        
        # Dual-track full metadata for interactive toggle and deep inspection
        "is_manga": is_manga,
        "is_color": is_color,
        "color_mode_label": publishing_econ.get("color_mode_label", "Black & White (Manga)" if is_manga else "Full Color"),
        "publisher_offset": {
            **pub_offset,
            "est_daily_net": daily_publisher_net,
            "est_monthly_net": monthly_publisher_net,
        },
        "kdp_pod": {
            **kdp_pod,
            "est_daily_royalty": daily_kdp_royalty,
            "est_monthly_royalty": monthly_kdp_royalty,
        },
        "economics": publishing_econ
    }

    # 4. Similar Bestsellers / Comps
    comps = []
    if database_items:
        # Match from real database items
        sorted_by_price = sorted(database_items, key=lambda x: abs((x.get("price") or 15.0) - price))
        for item in sorted_by_price[:4]:
            if item.get("asin") != product.get("asin"):
                comps.append({
                    "rank": item.get("rank", "--"),
                    "title": item.get("title", ""),
                    "author": item.get("author", ""),
                    "price": item.get("price"),
                    "cover_url": item.get("image_url", ""),
                    "url": item.get("url", ""),
                    "comp_reason": f"Similar {item.get('format', 'Graphic Novel')} Price Point & Sales Rank"
                })

    # Fallback comps if database is sparse
    if not comps:
        comps = [
            {
                "rank": "#3",
                "title": "Dungeon Crawler Carl, Vol. 1",
                "author": "Matt Dinniman",
                "price": 14.99,
                "cover_url": "https://m.media-amazon.com/images/I/81UODKkXq-L._AC_UY218_.jpg",
                "comp_reason": "High-velocity Indie Graphic Adaptation"
            },
            {
                "rank": "#7",
                "title": "Lore Olympus: Volume One",
                "author": "Rachel Smythe",
                "price": 16.99,
                "cover_url": "https://m.media-amazon.com/images/I/81M6h1i0XHL._AC_UY218_.jpg",
                "comp_reason": "Web-first reader onramp benchmark"
            }
        ]

    # 5. Creator Actionable Takeaways & Vulnerabilities (6 Strategic Vectors)
    vulnerabilities = generate_strategic_attack_vectors(
        product=product,
        series_telemetry=series_telemetry,
        rating=rating,
        price=price,
        reviews=reviews,
        format_val=fmt
    )

    # 6. Creator Footprint & Strategic Emulation Signal
    creator_fp = analyze_creator_footprint(
        author=product.get("author", ""),
        product_title=product.get("title", ""),
        database_items=database_items,
        writer=product.get("writer"),
        artist=product.get("artist"),
        creative_type=product.get("creative_type"),
        series_telemetry=series_telemetry
    )

    # 7. Reddit & Goodreads Community Intel
    try:
        p_rating = float(product.get("rating", 0) or 0)
    except (ValueError, TypeError):
        p_rating = 0.0
    try:
        p_reviews = int(product.get("reviews_count", 0) or 0)
    except (ValueError, TypeError):
        p_reviews = 0
    try:
        p_bsr = int(product.get("bsr_rank", 0) or 0)
    except (ValueError, TypeError):
        p_bsr = 0

    reddit_intel = extract_reddit_community_intel(
        title=product.get("title", ""),
        author=product.get("author", ""),
        format_val=product.get("format", ""),
        rating=p_rating,
        reviews_count=p_reviews,
        bsr_rank=p_bsr
    )
    goodreads_intel = extract_goodreads_intel(
        title=product.get("title", ""),
        author=product.get("author", ""),
        format_val=product.get("format", "")
    )

    # 8. Cross-Language Edition Resolution
    language_intel = resolve_language_editions(product, series_telemetry)

    return {
        "product": product,
        "language_intelligence": language_intel,
        "why_it_sells": why_it_sells,
        "keyword_dna": keyword_dna,
        "story_tropes": story_tropes,
        "primary_hook": primary_hook,
        "kdp_summary": kdp_summary,
        "comps": comps,
        "vulnerabilities": vulnerabilities,
        "creator_footprint": creator_fp,
        "reddit_intel": reddit_intel,
        "goodreads_intel": goodreads_intel,
        "series_telemetry": series_telemetry
    }
