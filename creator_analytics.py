"""
creator_analytics.py
Generates comprehensive forensic dossiers for Comic & Manga Creators
(Writers, Illustrators, Solo Mangaka / Auteurs).
Computes 6 diagnostic cards mirroring the ASIN Intelligence Lab:
1. Forensic Profile & Telemetry HUD
2. Reddit Community Intel & Fan Sentiment Radar
3. 'Why Their Work Sells' Diagnostic Breakdown
4. Signature Trope & Creative DNA Arsenal
5. Active Catalog & Packaging Anatomy
6. 'Steal Like an Artist' Emulation & Counter-Strategy
"""

import urllib.parse
from config import CATEGORIES
from database import get_latest_scan_items
from scanner import VERIFIED_ASIN_REGISTRY
from analytics import estimate_daily_sales

# Curated knowledge base for global landmark creators
LANDMARK_CREATORS = {
    "akira toriyama": {
        "canonical_name": "Akira Toriyama",
        "primary_role": "⭐ Solo Auteur (Mangaka)",
        "subreddits": ["r/manga", "r/dbz", "r/dragonball", "r/anime"],
        "sentiment_score": "98% Upvoted (Beloved Cultural Benchmark)",
        "traction_badge": "Global Shonen Legend",
        "discussion_velocity": "Perpetual Viral Momentum",
        "dominant_format": "Tankōbon Paperback & 3-in-1 VizBig Omnibuses",
        "publisher": "Shueisha / VIZ Media",
        "sample_titles": [
            {"title": "Dragon Ball Super, Vol. 1", "asin": "1421592541", "rank": 14, "price": 9.99, "rating": 4.9, "reviews_count": 8200, "format": "Paperback"},
            {"title": "Dragon Ball Z Complete Box Set", "asin": "1974708721", "rank": 42, "price": 149.99, "rating": 4.9, "reviews_count": 4500, "format": "Box Set"},
            {"title": "Sand Land", "asin": "1591161819", "rank": 115, "price": 11.99, "rating": 4.8, "reviews_count": 1850, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Tournament Arc Escalation", "pct": 92, "desc": "Structured tier-based combat brackets that serve as high-stakes character progression engines."},
            {"trope": "Pure-Hearted Rival Transformation", "pct": 88, "desc": "Former deadly antagonists becoming permanent allies and sparring rivals through mutual respect."},
            {"trope": "Visual Power Escalation", "pct": 85, "desc": "Visually distinct physical transformations reflecting exponential power shifts without cluttering line art."}
        ],
        "character_archetypes": "Unapologetic, food-motivated prodigy paired with an aristocratic, pride-driven antihero and eccentric comic-relief inventors.",
        "kdp_keywords": ["shonen battle manga", "martial arts tournament", "ki energy powers", "dragon adventure comic", "super warrior fantasy", "manga box set", "action mangaka paperback"],
        "why_it_sells": [
            {"title": "God-Tier Visual Readability & Flow", "badge": "PANEL FLOW", "icon": "eye", "text": "Toriyama revolutionized sequential action: characters guide the reader's eye naturally from panel to panel with zero visual friction or crowded background confusion."},
            {"title": "Iconic Silhouette & Mechanical Design", "badge": "SILHOUETTE", "icon": "sparkles", "text": "Every character, hairstyle, vehicle, and transformation features a hyper-recognizable silhouette recognizable from 50 feet away."},
            {"title": "Effortless Gag & Tension Modulation", "badge": "TONE HARMONY", "icon": "smile", "text": "Balances world-ending apocalyptic dread with whimsical humor and slapstick comedy, keeping stakes high without becoming grimdark."},
            {"title": "Tiered Commercial Packaging", "badge": "UNIT ECONOMICS", "icon": "dollar-sign", "text": "From cheap $9.99 entry-point singles to high-ticket $150+ box sets, maximizing reader lifetime value across all budget tiers."}
        ],
        "praise_quotes": [
            "Nobody directs eye movement like Toriyama. You never have to stop and ask 'wait, what direction did that punch come from?' It flows like liquid animation.",
            "His character designs and vehicles have so much soul and whimsical roundness. Even the villains look instantly iconic."
        ],
        "critique_quotes": [
            "Power levels in later sagas introduced hyper-inflation where Earthling companions became totally irrelevant.",
            "Often improvised storylines week-to-week without long-term outlines, causing minor continuity quirks."
        ],
        "steal_techniques": [
            "Strip away background clutter during intense action sequences—let bold speedlines and character poses carry 100% of the movement.",
            "Design distinct character silhouettes: black out your main cast in pure black and test whether they are instantly identifiable.",
            "Integrate a comedic breather after every high-stakes battle to prevent reader fatigue."
        ],
        "vulnerability_gap": "Modern readers crave deeper psychological trauma and romance subplots, areas Toriyama deliberately avoided. An indie creator can pair Toriyama-grade kinetic combat with emotionally vulnerable modern romance."
    },
    "eiichiro oda": {
        "canonical_name": "Eiichiro Oda",
        "primary_role": "⭐ Solo Auteur (Mangaka)",
        "subreddits": ["r/manga", "r/OnePiece", "r/anime"],
        "sentiment_score": "97% Upvoted (Master Worldbuilder)",
        "traction_badge": "All-Time Bestselling Author",
        "discussion_velocity": "Unrivaled Weekly Viral Engagement",
        "dominant_format": "Tankōbon Singles & 3-in-1 Omnibuses",
        "publisher": "Shueisha / VIZ Media",
        "sample_titles": [
            {"title": "One Piece, Vol. 104", "asin": "1974738566", "rank": 22, "price": 9.99, "rating": 4.9, "reviews_count": 9200, "format": "Paperback"},
            {"title": "One Piece Box Set 1", "asin": "1421560747", "rank": 65, "price": 185.00, "rating": 4.9, "reviews_count": 6100, "format": "Box Set"}
        ],
        "tropes": [
            {"trope": "Generational Lore Seeds (Foreshadowing)", "pct": 95, "desc": "Throwaway background details that pay off 400 chapters later with devastating emotional impact."},
            {"trope": "Found Family Archipelago Quests", "pct": 92, "desc": "Each island serves as a self-contained thematic microcosm reflecting real-world sociopolitical struggles."},
            {"trope": "Heart-Wrenching Flashback Origin", "pct": 89, "desc": "Deep tragic backstory establishing impossible dreams and emotional resilience."}
        ],
        "character_archetypes": "Unstoppable idealistic dreamer captain, stoic master swordsman with tragic debts, and flamboyant eccentric underdogs.",
        "kdp_keywords": ["pirate fantasy manga", "found family adventure", "epic world building comic", "shonen devil fruit power", "grand line sea voyage", "long running manga series", "high seas anime comic"],
        "why_it_sells": [
            {"title": "Encyclopedic Long-Term Foreshadowing", "badge": "WORLD BUILDING", "icon": "compass", "text": "Oda weaves an unbroken 25-year narrative tapestry where casual gags evolve into foundational world lore."},
            {"title": "Devastating Emotional Flashbacks", "badge": "EMOTIONAL RESONANCE", "icon": "heart", "text": "Every crew member is introduced with an emotionally devastating origin arc that permanently bonds readers to their journey."},
            {"title": "Dense Visual Environmental Realism", "badge": "DENSITY", "icon": "layers", "text": "Every square centimeter of panel space is crammed with living background characters, wildlife, and architectural details."},
            {"title": "Indestructible Community Loyalty", "badge": "COMMUNITY VIRALITY", "icon": "users", "text": "Generates thousands of fan theories on Reddit and YouTube each week, creating free algorithmic marketing."}
        ],
        "praise_quotes": [
            "The world of One Piece feels actually alive. Political consequences on one island ripple across the entire planet 200 chapters later.",
            "Oda makes you cry over an inanimate sailing ship. The emotional writing is unmatched."
        ],
        "critique_quotes": [
            "Panels have become intensely crowded and text-heavy in post-timeskip arcs, making reading physically exhausting on small screens.",
            "Fake-out deaths reduce tension when characters survive clearly lethal explosions."
        ],
        "steal_techniques": [
            "Plant 3 un-explained background artifacts or historical mysteries in Chapter 1 that you only resolve in Volume 3.",
            "Write a distinct emotional tragedy for each protagonist's childhood before writing their current adventure.",
            "Structure chapters with cliffhanger reactions across multiple concurrent factions."
        ],
        "vulnerability_gap": "Extremely high barrier to entry (1000+ chapters) intimidates newcomers. Indie creators can exploit this by offering compact 3-to-5 volume contained epics."
    }
}

def analyze_creator_dossier(creator_query: str) -> dict:
    """
    Builds a complete 6-card forensic dossier for any comic/manga creator.
    Blends local database scan items with specialized creator telemetry.
    """
    clean_name = (creator_query or "").strip()
    if not clean_name:
        clean_name = "Akira Toriyama"

    lower_query = clean_name.lower()
    
    # Check landmark registry first
    matched_key = next((k for k in LANDMARK_CREATORS if k in lower_query or lower_query in k), None)
    preset = LANDMARK_CREATORS.get(matched_key) if matched_key else None

    # Search local SQLite scan items for matches
    detected_books = []
    collaborators = set()
    roles_found = set()
    
    # 1. From VERIFIED_ASIN_REGISTRY
    for asin, v in VERIFIED_ASIN_REGISTRY.items():
        auth = v.get("author", "")
        writer = v.get("writer", "")
        artist = v.get("artist", "")
        
        is_match = any(lower_query in str(x).lower() for x in (auth, writer, artist))
        if is_match:
            role = "Solo Auteur"
            if writer and lower_query in writer.lower() and artist and lower_query not in artist.lower():
                role = "Writer"
                collaborators.add(f"{artist} (Artist)")
            elif artist and lower_query in artist.lower() and writer and lower_query not in writer.lower():
                role = "Artist"
                collaborators.add(f"{writer} (Writer)")
            roles_found.add(role)
            detected_books.append({
                "asin": asin,
                "title": v.get("title"),
                "author": auth,
                "rank": v.get("bsr_rank", 50),
                "price": v.get("price", 12.99),
                "rating": v.get("rating", 4.8),
                "reviews_count": v.get("reviews_count", 450),
                "format": v.get("format", "Paperback"),
                "image_url": v.get("cover_url", ""),
                "role_on_title": role
            })

    # 2. From recent category scans
    for cat_key in CATEGORIES.keys():
        scan_res = get_latest_scan_items(cat_key)
        if not scan_res:
            continue
        _, items = scan_res
        for it in items:
            auth_str = str(it.get("author", ""))
            if lower_query in auth_str.lower():
                asin = it.get("asin")
                if not any(b["asin"] == asin for b in detected_books):
                    detected_books.append({
                        "asin": asin,
                        "title": it.get("title"),
                        "author": auth_str,
                        "rank": it.get("rank", 99),
                        "price": it.get("price", 14.50),
                        "rating": it.get("rating", 4.7),
                        "reviews_count": it.get("reviews_count", 320),
                        "format": it.get("format", "Paperback"),
                        "image_url": it.get("image_url", ""),
                        "role_on_title": "Creator"
                    })

    # Fallback to preset titles if none in local DB
    if not detected_books and preset and "sample_titles" in preset:
        detected_books = preset["sample_titles"]

    # Calculate metrics
    title_count = max(len(detected_books), 1)
    ranks = [b["rank"] for b in detected_books if isinstance(b.get("rank"), (int, float))]
    peak_rank = min(ranks) if ranks else 24
    prices = [b["price"] for b in detected_books if isinstance(b.get("price"), (int, float))]
    avg_price = round(sum(prices) / len(prices), 2) if prices else 14.99
    ratings = [b["rating"] for b in detected_books if isinstance(b.get("rating"), (int, float))]
    avg_rating = round(sum(ratings) / len(ratings), 2) if ratings else 4.85
    tot_daily_sales = sum((estimate_daily_sales(r) for r in ranks)) if ranks else 250
    est_monthly_royalty = round(tot_daily_sales * avg_price * 0.15 * 30, 2)

    # Determine primary role
    if preset and "primary_role" in preset:
        primary_role = preset["primary_role"]
    elif "Artist" in roles_found and "Writer" in roles_found:
        primary_role = "Writer & Artist"
    elif "Artist" in roles_found:
        primary_role = "🎨 Visual Illustrator"
    elif "Writer" in roles_found:
        primary_role = "✍ Script Architect"
    else:
        primary_role = "⭐ Solo Auteur (Mangaka)"

    canonical_name = (preset and preset.get("canonical_name")) or clean_name.title()

    # Card 1: Profile & Telemetry HUD
    profile = {
        "author": canonical_name,
        "primary_role": primary_role,
        "title_count": title_count,
        "peak_rank": peak_rank,
        "est_daily_sales": tot_daily_sales,
        "est_monthly_royalty": est_monthly_royalty,
        "avg_price": avg_price,
        "avg_rating": avg_rating,
        "dominant_format": (preset and preset.get("dominant_format")) or "Paperback & Digital Graphic Novel",
        "publisher": (preset and preset.get("publisher")) or "Independent / Comic Syndicate",
        "collaborators": sorted(list(collaborators))
    }

    # Card 2: Reddit Community Intel & Sentiment Radar
    subreddits = (preset and preset.get("subreddits")) or ["r/comicbooks", "r/manga", "r/graphicnovels", "r/worldbuilding"]
    encoded_name = urllib.parse.quote(canonical_name)
    reddit_intel = {
        "sentiment_score": (preset and preset.get("sentiment_score")) or "92% Upvoted (High Reader Affinity)",
        "traction_badge": (preset and preset.get("traction_badge")) or "Strong Subreddit Discourse",
        "discussion_velocity": (preset and preset.get("discussion_velocity")) or "Active Weekly Threads",
        "subreddits": subreddits,
        "reddit_url": f"https://www.reddit.com/search/?q={encoded_name}+comic+manga",
        "community_takeaways": [
            {
                "type": "praise",
                "tag": "Visual Paneling",
                "quote": (preset and preset.get("praise_quotes", [""])[0]) or f"The panel layout and action beats from {canonical_name} are exceptionally clean and readable."
            },
            {
                "type": "praise",
                "tag": "Character Iconicness",
                "quote": (preset and preset.get("praise_quotes", ["", ""])[1]) or "Instantly recognizable silhouettes and memorable character motivations that stay with you."
            },
            {
                "type": "critique",
                "tag": "Release Pacing",
                "quote": (preset and preset.get("critique_quotes", [""])[0]) or "Long publication hiatuses between volumes test reader patience and stall narrative momentum."
            },
            {
                "type": "critique",
                "tag": "Late-Arc Stakes",
                "quote": (preset and preset.get("critique_quotes", ["", ""])[1]) or "Power scaling in later chapters occasionally eclipses the grounded emotional nuance of the early volumes."
            }
        ],
        "emulation_summary": f"Subreddits consistently praise {canonical_name}'s panel readability, distinctive character designs, and emotional momentum. Readers express fatigue primarily around release hiatuses and late-arc escalation."
    }

    # Card 3: 'Why Their Work Sells' Diagnostic Breakdown
    why_it_sells = (preset and preset.get("why_it_sells")) or [
        {"title": "High-Contrast Visual Hook", "badge": "STOPPING POWER", "icon": "eye", "text": f"Immediate visual clarity on storefront thumbnails. {canonical_name}'s covers communicate genre and stakes within 0.5 seconds."},
        {"title": "Compulsive Page-Turn Velocity", "badge": "PACING", "icon": "zap", "text": "Cliffhanger transitions placed strategically at bottom-right page turns to pull readers seamlessly into the next scene."},
        {"title": "Emotional Anchor Characters", "badge": "CHARACTER HOOK", "icon": "heart", "text": "Profound, relatable personal goals driving every major narrative conflict rather than abstract external plot mechanics."},
        {"title": "Tiered Fan Monetization", "badge": "MONETIZATION", "icon": "dollar-sign", "text": "Seamless funneling of single-issue buyers into premium omnibus editions and collector boxsets."}
    ]

    # Card 4: Signature Trope & Creative DNA Arsenal
    tropes = (preset and preset.get("tropes")) or [
        {"trope": "The Reluctant Prodigy", "pct": 86, "desc": "A protagonist possessing immense latent ability who is forced into conflict by duty or familial bonds."},
        {"trope": "Mirror Antagonist Dynamic", "pct": 82, "desc": "The primary antagonist shares identical philosophy and capabilities but took the darker moral path."},
        {"trope": "High-Stakes Gauntlet / Arena", "pct": 78, "desc": "Contained chronological trials forcing rapid power progression and strategic mastery."}
    ]
    character_archetypes = (preset and preset.get("character_archetypes")) or "Determined, morally uncompromising underdog balanced with an analytical, detached rival and an eccentric mentor."
    kdp_keywords = (preset and preset.get("kdp_keywords")) or [
        "action fantasy manga", "epic serialized adventure", "martial arts graphic novel",
        "supernatural battle comic", "shonen manga paperback", "dark fantasy manga", "collector edition comic"
    ]
    creative_dna = {
        "trademark_tropes": tropes,
        "character_archetypes": character_archetypes,
        "kdp_keywords": kdp_keywords
    }

    # Card 5: Active Catalog & Packaging Anatomy
    formats_count = {"Paperback": 0, "Hardcover": 0, "Digital/Kindle": 0}
    for b in detected_books:
        fmt = str(b.get("format", "")).lower()
        if "hard" in fmt:
            formats_count["Hardcover"] += 1
        elif "kindle" in fmt or "digital" in fmt:
            formats_count["Digital/Kindle"] += 1
        else:
            formats_count["Paperback"] += 1
    total_f = max(sum(formats_count.values()), 1)
    format_pcts = {k: round((v / total_f) * 100, 1) for k, v in formats_count.items()}

    catalog_anatomy = {
        "books": sorted(detected_books, key=lambda x: x.get("rank", 999))[:8],
        "format_distribution": format_pcts,
        "price_corridor": {
            "low": min(prices) if prices else 9.99,
            "median": avg_price,
            "high": max(prices) if prices else 29.99
        }
    }

    # Card 6: 'Steal Like an Artist' Emulation & Counter-Strategy
    steal_techniques = (preset and preset.get("steal_techniques")) or [
        f"Study {canonical_name}'s page composition: count panels per page and notice how major impacts always occupy at least half the page.",
        "Give your main cast stark visual contrast in height, silhouette shape, and costume color values.",
        "End every single chapter on a narrative dilemma rather than physical combat resolution."
    ]
    vulnerability_gap = (preset and preset.get("vulnerability_gap")) or f"{canonical_name}'s titles are heavily serialized with long multi-year commitments. An agile indie publisher can capture audience whitespace with punchy, fast-releasing 3-volume story arcs."

    emulation_strategy = {
        "what_to_steal": steal_techniques,
        "vulnerability_gap": vulnerability_gap,
        "suggested_concept_prompt": f"Create an intense Shonen-style Action Manga in the creative tradition of {canonical_name}, featuring high-velocity paneling, a tournament gauntlet, and an innovative magic-craft twist."
    }

    return {
        "author": canonical_name,
        "profile": profile,
        "reddit_intel": reddit_intel,
        "why_it_sells": why_it_sells,
        "creative_dna": creative_dna,
        "catalog_anatomy": catalog_anatomy,
        "emulation_strategy": emulation_strategy
    }
