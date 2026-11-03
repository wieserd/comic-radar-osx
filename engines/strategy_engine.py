"""
Comic Radar OS - Complete Comic Strategy Architect Engine
Generates publication-ready 5-pillar master comic strategies counter-engineered from bestseller ASIN comps.
All outputs strictly in English.
"""

import datetime
from typing import Dict, Any, Optional

def generate_complete_comic_strategy(intel: Dict[str, Any], asin_override: Optional[str] = None) -> Dict[str, Any]:
    """
    Compiles a comprehensive 5-pillar publishing and creative strategy
    based on forensic ASIN telemetry, narrative tropes, unit economics, and audience signals.
    """
    p = intel.get("product", {})
    comp_asin = asin_override or p.get("asin", "UNKNOWN_ASIN")
    comp_title = p.get("title", "Bestselling Graphic Novel")
    comp_author = p.get("author", "Top Category Creator")
    comp_rank = p.get("bsr_rank", 50)
    comp_price = float(p.get("price") or 14.99)
    comp_format = p.get("format", "Paperback")

    tropes = intel.get("story_tropes", [])
    primary_hook = intel.get("primary_hook", "High-Stakes Character Odyssey")
    keyword_dna = intel.get("keyword_dna", [])
    creator_fp = intel.get("creator_footprint", {})
    reddit_intel = intel.get("reddit_intel", {})
    vulns = intel.get("audience_vulnerabilities", [])

    # Extract dynamic tropes or fallbacks
    t1 = tropes[0]["trope"] if len(tropes) > 0 else "Reluctant Ally"
    t2 = tropes[1]["trope"] if len(tropes) > 1 else "Forbidden Bond"
    t3 = tropes[2]["trope"] if len(tropes) > 2 else "Hidden Power Awakening"

    # Determine format archetype
    is_manga = any(k in comp_title.lower() or k in comp_format.lower() for k in ["manga", "vol.", "volume", "tankobon"])
    is_hardcover = "hardcover" in comp_format.lower()

    if is_manga:
        trim_size = "5\" x 7.5\" (Standard Manga Tankobon)"
        color_mode = "Black & White Interior with High-Contrast Screentones"
        page_count = 192
        rec_price = 11.99
        est_print_cost = 3.25
    elif is_hardcover:
        trim_size = "7\" x 10\" (Deluxe Oversized Hardcover)"
        color_mode = "Premium Full Color with Gloss Coated Paper"
        page_count = 144
        rec_price = 27.99
        est_print_cost = 9.40
    else:
        trim_size = "6\" x 9\" (Standard Graphic Novel Trim)"
        color_mode = "Standard Full Color, 60# White Paper"
        page_count = 160
        rec_price = 14.99
        est_print_cost = 4.45

    # Unit economics calculations
    net_royalty = round((rec_price * 0.60) - est_print_cost, 2)
    margin_pct = round((net_royalty / rec_price) * 100, 1) if rec_price > 0 else 0

    # Projected monthly figures
    proj_30 = round(30 * 30 * net_royalty)
    proj_60 = round(60 * 30 * net_royalty)
    proj_90 = round(90 * 30 * net_royalty)

    # Inverted cliché logic from vulnerabilities
    vuln_text = vulns[0] if len(vulns) > 0 else "Avoid pacing slumps in mid-volume chapters."
    inversion_angle = f"Exploit reader dissatisfaction: Where '{comp_title[:30]}' receives critique for '{vuln_text[:45]}', this strategy enforces unrelenting scene momentum."

    strategy = {
        "metadata": {
            "comp_asin": comp_asin,
            "comp_title": comp_title,
            "comp_author": comp_author,
            "comp_rank": comp_rank,
            "comp_format": comp_format,
            "generated_at": datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        },
        "pillar_narrative": {
            "title": "Narrative Architecture & Script Pacing",
            "logline": f"An intense, high-concept graphic narrative merging '{t1}' with the explosive pacing of '{t2}', engineered for immediate reader binge-consumption.",
            "premise": f"Set against a visually arresting backdrop, two opposing forces navigate '{t3}'. Tailored specifically for fans of {comp_author}, but built with higher narrative stakes and modern cliffhanger engineering.",
            "primary_hook": primary_hook,
            "tropes_to_emulate": [
                {"trope": t1, "rationale": "Proven high-converting emotional anchor that drives viral fan discussions."},
                {"trope": t2, "rationale": "Deepens secondary character stakes and generates audience loyalty."},
                {"trope": t3, "rationale": "Sustains multi-issue reading velocity across the mid-book bridge."}
            ],
            "cliches_to_invert": [
                {"cliche": "Predictable Third-Act Status Quo Reset", "inversion": "Introduce an irreversible consequence in Chapter 4 that permanently rewires character relationships."},
                {"cliche": "Prolonged Exposition Dumps", "inversion": "Deliver lore through active conflict and environmental storytelling rather than narrative text blocks."}
            ],
            "volume_one_cliffhanger": "End Volume 1 on a paradigm shift revelation that transforms the primary protagonist's perceived victory into an escalating crisis, forcing immediate pre-orders for Volume 2."
        },
        "pillar_visual": {
            "title": "Creative Direction & Visual Style",
            "linework_style": "Dynamic weighted contour lines with high silhouette clarity. Expressive character facial geometry optimized for small mobile preview screens and Kickstarter reward cards.",
            "color_and_lighting": color_mode,
            "character_silhouette_rule": "Every lead protagonist must have a distinct 3-second recognizable silhouette (distinct hair shape, asymmetrical outerwear, signature prop) to maximize viral fan-art conversion.",
            "cover_conversion_directive": f"Front cover must feature single-subject focal power with high-contrast complementary color palette. Rule of thirds placement with 60% top title safe-zone for mobile Amazon thumbnail readability."
        },
        "pillar_production": {
            "title": "Production & Creator Pipeline",
            "creator_model": "Writer & Artist 50/50 Creator-Owned Partnership" if creator_fp.get("is_duo") else "Solo Auteur Fast-Cadence Pipeline",
            "trim_size": trim_size,
            "page_count": f"{page_count} Pages",
            "milestone_schedule": [
                {"month": "Month 1", "milestone": "Full script completion (Issue #1–#6) + Complete character turnaround model sheets."},
                {"month": "Month 2–3", "milestone": "Rough layouts, pencil passes, and speech balloon placement tests."},
                {"month": "Month 4", "milestone": "Final inking and digital screentones/color rendering."},
                {"month": "Month 5", "milestone": "Lettering pass, sound effects placement, proof copy generation via Amazon KDP print-on-demand."},
                {"month": "Month 6", "milestone": "Pre-launch social momentum build + Volume 1 official release."}
            ]
        },
        "pillar_economics": {
            "title": "KDP Unit Economics & Sweetspot Pricing",
            "list_price": f"${rec_price:.2f}",
            "print_cost": f"${est_print_cost:.2f}",
            "net_royalty": f"${net_royalty:.2f}",
            "margin_pct": f"{margin_pct}%",
            "pricing_strategy": "Volume 1 Onramp Model: Price competitively to lower friction for new readers, driving Amazon BSR rank into Top 50, then monetize backlist on subsequent volumes at premium price points.",
            "monthly_projections": {
                "velocity_30": {"units_day": 30, "units_month": 900, "net_profit": f"${proj_30:,}"},
                "velocity_60": {"units_day": 60, "units_month": 1800, "net_profit": f"${proj_60:,}"},
                "velocity_90": {"units_day": 90, "units_month": 2700, "net_profit": f"${proj_90:,}"}
            }
        },
        "pillar_launch": {
            "title": "Go-to-Market & Launch Roadmap",
            "phase1_seeding": "Publish prologue and first 20 pages vertically formatted on Webtoon, GlobalComix, and Instagram to build email waitlist.",
            "phase2_crowdfunding": f"Launch 30-day Kickstarter campaign offering Deluxe Hardcover editions, variant cover prints, and author signatures with a $15,000 funding target.",
            "phase3_amazon_surge": f"Synchronize physical paperback and digital Kindle release with backer fulfillment to trigger Amazon's 'Popular Releases' and category bestseller badges.",
            "backend_keywords": [d.get("phrase") for d in keyword_dna[:7]] if keyword_dna else [
                "graphic novel adventure", "indie comic fantasy", "manga paperback volume",
                "character driven sequential art", "supernatural comic series", "ya visual storytelling", "bestselling graphic fiction"
            ],
            "inversion_angle": inversion_angle
        }
    }

    # Generate complete Pitch Sheet Markdown
    strategy["pitch_sheet_markdown"] = _compile_pitch_markdown(strategy)
    return strategy

def _compile_pitch_markdown(s: Dict[str, Any]) -> str:
    m = s["metadata"]
    n = s["pillar_narrative"]
    v = s["pillar_visual"]
    p = s["pillar_production"]
    e = s["pillar_economics"]
    l = s["pillar_launch"]

    md = f"""# Master Comic Strategy Dossier: Counter-Engineered from {m['comp_title']}
**Target ASIN Comp:** {m['comp_asin']} | **Author Comp:** {m['comp_author']} | **Category Peak:** #{m['comp_rank']}
**Generated On:** {m['generated_at']}

---

## 1. Narrative Architecture & Story Hooks
- **Logline:** {n['logline']}
- **Core Premise:** {n['premise']}
- **Primary Story Hook:** {n['primary_hook']}
- **Tropes to Emulate:**
{chr(10).join([f"  • **{t['trope']}:** {t['rationale']}" for t in n['tropes_to_emulate']])}
- **Cliché Inversions:**
{chr(10).join([f"  • *Avoid {c['cliche']}:* {c['inversion']}" for c in n['cliches_to_invert']])}
- **Volume 1 Ending Cliffhanger:** {n['volume_one_cliffhanger']}

---

## 2. Creative Direction & Visual Style
- **Linework & Inking:** {v['linework_style']}
- **Color & Lighting:** {v['color_and_lighting']}
- **Character Silhouette Directive:** {v['character_silhouette_rule']}
- **Cover Conversion Rule:** {v['cover_conversion_directive']}

---

## 3. Production & Creator Pipeline
- **Creator Framework:** {p['creator_model']}
- **Format Specs:** {p['trim_size']} • {p['page_count']}
- **Milestone Delivery Roadmap:**
{chr(10).join([f"  • **{ms['month']}:** {ms['milestone']}" for ms in p['milestone_schedule']])}

---

## 4. KDP Unit Economics & Sweetspot Pricing
- **Target Retail Price:** {e['list_price']}
- **Estimated KDP Print Cost:** {e['print_cost']}
- **Estimated Net Royalty:** {e['net_royalty']} per copy ({e['margin_pct']} net margin)
- **Revenue Projections:**
  • 30 copies/day (~900/mo): **{e['monthly_projections']['velocity_30']['net_profit']}/month**
  • 60 copies/day (~1,800/mo): **{e['monthly_projections']['velocity_60']['net_profit']}/month**
  • 90 copies/day (~2,700/mo): **{e['monthly_projections']['velocity_90']['net_profit']}/month**

---

## 5. Go-to-Market & Launch Protocol
- **Phase 1 (Audience Seeding):** {l['phase1_seeding']}
- **Phase 2 (Kickstarter Crowdfunding):** {l['phase2_crowdfunding']}
- **Phase 3 (Amazon Algorithm Surge):** {l['phase3_amazon_surge']}
- **Competitive Angle:** {l['inversion_angle']}
- **Target KDP Backend Keywords:**
{chr(10).join([f"  {idx+1}. {kw}" for idx, kw in enumerate(l['backend_keywords'])])}
"""
    return md.strip()

def generate_strategic_attack_vectors(
    product: Dict[str, Any],
    series_telemetry: Optional[Dict[str, Any]] = None,
    rating: float = 4.5,
    price: float = 14.99,
    reviews: int = 100,
    format_val: str = "Paperback"
) -> list:
    """
    Generates publication-ready 6 Strategic Attack Vectors for an ASIN comp.
    Always returns exactly 6 structured counter-engineering directives.
    """
    title = product.get("title", "this title")
    author = product.get("author", "comp creator")
    pages = int(product.get("page_count") or 160)
    publisher = product.get("publisher", "mainstream press")

    # Vector 1: Pricing & Format Wedge
    if price >= 16.00:
        v1_text = (
            f"At **${price:.2f}**, this comp operates near the ceiling of impulse affordability. "
            f"Launch your comparable softcover comic at **$12.99–$13.99** to eliminate purchase hesitation. "
            f"Under-pricing by $3.00–$5.00 triggers immediate click-through conversion from price-sensitive readers."
        )
        v1_badge = "PRICE ARBITRAGE"
    elif price <= 9.99:
        v1_text = (
            f"Priced aggressively low at **${price:.2f}** ({format_val}). Do not enter a race to the bottom on price. "
            "Instead, attack with **Format Escalation**: offer an oversized 7x10 deluxe edition or bundle the first "
            "3 story arcs (220+ pages) at $15.99 to dominate perceived page-per-dollar value."
        )
        v1_badge = "FORMAT ESCALATION"
    else:
        v1_text = (
            f"Priced in the category median at **${price:.2f}**. Secure an economic wedge by bundling "
            "digital bonus materials (behind-the-scenes concept art, creator commentary pages) alongside "
            "a competitive $13.99 print price point to maximize net KDP profit margins."
        )
        v1_badge = "VALUE BUNDLING"

    # Vector 2: Narrative Velocity & Early Hook Density
    v2_text = (
        "Mainstream releases frequently consume 2–3 chapters on exposition and worldbuilding before inciting conflict. "
        "Attack by engineering an **instant hook on page 1–3**: introduce high personal stakes and the central dilemma "
        "before page 5, delivering a self-contained, emotionally satisfying Volume 1 climax that hooks sequential read-through."
    )

    # Vector 3: Visual Hierarchy & Mobile Thumbnail Contrast
    v3_text = (
        "Over 68% of Amazon comic discovery happens on mobile screens where covers render at only 80px wide. "
        "Counter this comp's cover with **high-contrast visual silhouette disruption**: employ a vivid 2-color dominant "
        "palette with oversized, bold title typography that remains razor-sharp at micro scale."
    )

    # Vector 4: Sequential Release Cadence & Read-Through Velocity
    tracked_count = series_telemetry.get("tracked_volume_count", 1) if series_telemetry else 1
    if tracked_count > 1:
        v4_text = (
            f"This title relies on a sequential funnel ({tracked_count} volumes tracked). Mainstream publishers average "
            "6 to 12 months between physical releases, bleeding reader retention. Batch-produce Volumes 1 & 2 concurrently "
            "and drop Volume 2 within **60–90 days** to capture compounded backlist read-through LTV while Amazon's new-release boost is active."
        )
    else:
        v4_text = (
            "This title operates primarily as a standalone or early entry. Beat single-issue churn by planning a "
            "pre-announced **3-part mini-series arc**. Announcing Volume 2 pre-orders in the backmatter of Volume 1 "
            "converts casual readers into high-LTV recurring collectors."
        )

    # Vector 5: Audience Review Gap & Sentiment Inversion
    if rating < 4.5:
        v5_text = (
            f"At a **{rating:.1f}★** rating, reader reviews reveal narrative friction (e.g., cliffhanger fatigue, "
            "dialogue pacing, or tonal inconsistency). Mine their 2★ and 3★ reviews and counter-program directly: "
            "advertise crisp pacing, character emotional payoff, and definitive story resolution."
        )
        v5_badge = "FRICTION EXPLOIT"
    else:
        v5_text = (
            f"With a stellar **{rating:.1f}★** rating across {reviews:,} reviews, audience satisfaction is high. "
            "Exploit the **'Content Hunger Gap'**: readers who finished this book have no remaining backlist to read. "
            "Position your comic as the natural next fix by adopting inverted sub-tropes and adjacent thematic hooks."
        )
        v5_badge = "HUNGER GAP EXPLOIT"

    # Vector 6: KDP Search Wedge & Long-Tail Foothold
    v6_text = (
        "Mainstream publishers rarely optimize all 7 KDP backend keyword slots for emerging micro-genres. "
        "Target high-intent long-tail keyword strings that this bestseller ranks for broadly but hasn't saturated: "
        "pair broad discovery terms ('graphic novel', 'manga') with hungry micro-niches ('progression fantasy comic', 'cozy fantasy graphic novel')."
    )

    return [
        {
            "title": "Pricing Corridor & Format Wedge",
            "badge": v1_badge,
            "icon": "dollar-sign",
            "text": v1_text
        },
        {
            "title": "Narrative Velocity & Early Hook Density",
            "badge": "HOOK ACCELERATION",
            "icon": "zap",
            "text": v2_text
        },
        {
            "title": "Visual Hierarchy & Mobile Thumbnail Contrast",
            "badge": "THUMBNAIL STOPPING POWER",
            "icon": "eye",
            "text": v3_text
        },
        {
            "title": "Rapid-Release Cadence & Sequential LTV",
            "badge": "CADENCE ARBITRAGE",
            "icon": "clock",
            "text": v4_text
        },
        {
            "title": "Audience Review Gap & Sentiment Inversion",
            "badge": v5_badge,
            "icon": "heart-crack",
            "text": v5_text
        },
        {
            "title": "Long-Tail KDP Search Foothold",
            "badge": "SEO INTERCEPTION",
            "icon": "search",
            "text": v6_text
        }
    ]
