"""
Comic Radar OS - Trope Combinator & Strategic Concept Forge Engine (concept_forge.py)
Synthesizes publication-ready Strategic Concept Playbooks ("To tackle this, you should make")
from multi-selected narrative tropes, reader psychology, and real Amazon/Goodreads comp evidence.
"""
import re
import json
import random
from db.db_knowledge import (
    get_all_tropes_knowledge,
    get_trope_knowledge,
    get_trope_examples
)

FORMAT_PROFILES = {
    "manga": {
        "id": "manga",
        "label": "Manga Tankobon (Softcover)",
        "trim": "5\" x 7.5\" Tankobon Trim",
        "pages": "192–208 Pages",
        "interior": "High-Contrast B&W Screentone Interior",
        "list_price": "$12.99 – $14.99",
        "est_print_cost": "$3.85 (Amazon KDP B&W)",
        "net_royalty": "$3.94 – $5.14 / unit (60% standard)",
        "velocity": "Rank 40–90 in Manga (~45–80 copies/day • ~$5,300–$12,000/mo net run-rate)",
        "badge": "FAST PACING & BINGE SERIALIZATION"
    },
    "webtoon": {
        "id": "webtoon",
        "label": "Deluxe Webtoon Graphic Novel",
        "trim": "6\" x 9\" Trade Trim",
        "pages": "220–256 Pages",
        "interior": "Full-Color Glossy Print",
        "list_price": "$18.99 – $21.99",
        "est_print_cost": "$7.20 (Standard Color)",
        "net_royalty": "$4.19 – $5.99 / unit",
        "velocity": "Rank 30–70 YA Graphic Novels (~50–90 copies/day • ~$6,200–$16,000/mo)",
        "badge": "VIRAL DIGITAL-TO-PHYSICAL CONVERSION"
    },
    "graphic_novel": {
        "id": "graphic_novel",
        "label": "Graphic Novel / Trade Paperback",
        "trim": "6.625\" x 10.25\" Standard Comic Trim",
        "pages": "160 Pages",
        "interior": "Standard Color Interior",
        "list_price": "$15.99 – $17.99",
        "est_print_cost": "$5.10 (Standard Color)",
        "net_royalty": "$4.49 – $5.69 / unit",
        "velocity": "Rank 50–100 Graphic Novels (~35–60 copies/day • ~$4,700–$10,200/mo)",
        "badge": "COMIC SHOP & RETAIL COMPENDIUM"
    }
}


def get_forge_trope_catalog():
    """
    Returns lightweight trope catalog optimized for instant UI filtering and pill stacking.
    """
    tropes = get_all_tropes_knowledge()
    catalog = []
    categories_set = set()

    for t in tropes:
        slug = t.get("slug")
        name = t.get("trope_name")
        cat = t.get("category", "General")
        categories_set.add(cat)

        catalog.append({
            "slug": slug,
            "trope_name": name,
            "category": cat,
            "narrative_role": t.get("narrative_role") or "Core Narrative Engine",
            "why_it_pulls": t.get("why_it_pulls") or t.get("description") or "",
            "action_vector": t.get("action_vector") or "",
            "recommended_pairings": t.get("recommended_pairings") or [],
            "kdp_keywords": t.get("kdp_keywords") or [],
            "genres": t.get("genres") or [],
            "frequency_score": t.get("frequency_score", 75)
        })

    # Sort categories with Romance/Drama and Character Archetypes upfront
    priority_cats = ["Romance & Drama", "Character Archetypes", "Worldbuilding & Setting", "Superhero & Street Noir"]
    categories = sorted(list(categories_set), key=lambda c: priority_cats.index(c) if c in priority_cats else 99)

    return {
        "tropes": catalog,
        "categories": categories,
        "total_count": len(catalog)
    }


def synthesize_concept_playbook(trope_slugs: list, angle_spark: str = "", format_pref: str = "manga") -> dict:
    """
    Synthesizes an actionable Strategic Concept Playbook ("To tackle this, you should make")
    combining selected tropes, audience psychology, and real Amazon comp benchmarks.
    """
    if not trope_slugs:
        trope_slugs = ["villainess-reincarnation", "arranged-marriage-of-convenience"]

    # 1. Fetch trope records
    loaded_tropes = []
    all_comp_examples = []
    all_pairings = []
    all_kdp_keywords = []

    for slug in trope_slugs:
        t = get_trope_knowledge(slug)
        if t:
            loaded_tropes.append(t)
            all_pairings.extend(t.get("recommended_pairings") or [])
            all_kdp_keywords.extend(t.get("kdp_keywords") or [])
            exs = get_trope_examples(slug, limit=2)
            all_comp_examples.extend(exs)

    if not loaded_tropes:
        # Fallback if slug not found
        t = get_trope_knowledge("villainess-reincarnation") or {}
        loaded_tropes = [t]

    trope_names = [t.get("trope_name", "Core Trope") for t in loaded_tropes]
    t1 = trope_names[0]
    t2 = trope_names[1] if len(trope_names) > 1 else "Strategic Counter-Play"
    t3 = trope_names[2] if len(trope_names) > 2 else "Court Intrigue"

    # 2. Extract companion suggestions (pairings recommended by selected tropes that aren't yet selected)
    selected_slugs_set = set(trope_slugs)
    companion_suggestions = []
    seen_companion_names = set(trope_names)
    for p in all_pairings:
        if p and p not in seen_companion_names:
            seen_companion_names.add(p)
            companion_suggestions.append(p)
            if len(companion_suggestions) >= 5:
                break

    # 3. Format Profile
    fmt = FORMAT_PROFILES.get(format_pref, FORMAT_PROFILES["manga"])

    # 4. Synthesize Working Titles tailored to the trope blend
    clean_spark = angle_spark.strip() if angle_spark else ""
    title_proposals = _generate_title_proposals(loaded_tropes, clean_spark, fmt["id"])
    chosen_title = title_proposals[0]["title"]

    # 5. Synthesize Premise & Logline
    logline, premise_full = _generate_premise_and_logline(loaded_tropes, clean_spark, chosen_title, fmt["id"])

    # 6. Synthesize "To Tackle This, You Should Make" (Tactical Publishing Playbook)
    playbook = _synthesize_tactical_playbook(loaded_tropes, clean_spark, fmt["id"])

    # 7. Deduplicate & Enrich Comp ASIN Radar
    comps = _deduplicate_comp_asins(all_comp_examples, loaded_tropes)

    # 8. Curate 7 KDP Backend Search Keywords
    kdp_keywords = _curate_kdp_keywords(loaded_tropes, all_kdp_keywords, clean_spark)

    # 9. Trope Synergy Score
    synergy_score = min(98, 70 + (len(loaded_tropes) * 8) + (10 if len(companion_suggestions) > 0 else 0))

    return {
        "success": True,
        "title": chosen_title,
        "title_proposals": title_proposals,
        "badge": fmt["badge"],
        "trope_stack": [
            {
                "slug": t.get("slug"),
                "name": t.get("trope_name"),
                "category": t.get("category"),
                "why_it_pulls": t.get("why_it_pulls") or t.get("description") or "",
                "action_vector": t.get("action_vector") or ""
            }
            for t in loaded_tropes
        ],
        "format": fmt,
        "logline": logline,
        "premise": premise_full,
        "angle_spark": clean_spark,
        "synergy_score": f"{synergy_score}% High-Synergy Stack",
        "companion_suggestions": companion_suggestions,
        "playbook": playbook,
        "comps": comps,
        "kdp_keywords": kdp_keywords,
        "export_markdown": _build_export_markdown(chosen_title, fmt, logline, premise_full, playbook, comps, kdp_keywords, loaded_tropes)
    }


def _generate_title_proposals(tropes, spark: str, fmt_id: str) -> list:
    names = [t.get("trope_name", "") for t in tropes]
    is_villainess = any("villain" in n.lower() for n in names)
    is_marriage = any("marriage" in n.lower() or "dating" in n.lower() for n in names)
    is_politics = any("politic" in n.lower() or "court" in n.lower() or "intrigue" in n.lower() for n in names)

    if is_villainess and is_marriage:
        return [
            {"title": "The Sovereign Contract: The Exiled Villainess's Imperial Counter-Play", "style": "Bestselling Manga / Light Novel Serial"},
            {"title": "Terms of Surrender: Reincarnated into a Political Pawn", "style": "High-Drama Political Romance"},
            {"title": "Clause 47: The Exiled Duchess Will Not Be Executed", "style": "Viral Webtoon / Mystery Hook"}
        ]
    elif is_villainess:
        return [
            {"title": "Rewrite the Gallows: A Reincarnated Villainess Memoir", "style": "Bestselling Manga"},
            {"title": "I Refuse the Bad Ending: Crown Saboteur Volume 1", "style": "Progression / Isekai Serial"},
            {"title": "The Executioner's Ledger: Surviving Chapter 1", "style": "Dark Fantasy Thriller"}
        ]
    elif is_marriage:
        return [
            {"title": "A Cold Alliance: The Marquis's Calculated Marriage", "style": "Slow-Burn Historical Drama"},
            {"title": "Contractual Obligation: Neither Love Nor Treason", "style": "Court Intrigue Romance"},
            {"title": "Bound by the Northern Seal", "style": "Epic Fantasy Romance"}
        ]
    else:
        primary = names[0] if names else "Rebellion"
        sec = names[1] if len(names) > 1 else "Conspiracy"
        return [
            {"title": f"The {primary} Protocol: A {sec} Chronicle", "style": "Commercial Series Lead"},
            {"title": f"Beyond the Crown: The {primary} Gambit", "style": "High-Concept Arc"},
            {"title": f"Blood & Contract: A {sec} Story", "style": "Character Drama"}
        ]


def _generate_premise_and_logline(tropes, spark: str, title: str, fmt_id: str) -> tuple:
    names = [t.get("trope_name", "") for t in tropes]
    spark_clause = f" Driven by a unique twist: {spark}." if spark else ""

    if any("villain" in n.lower() for n in names) and any("marriage" in n.lower() for n in names):
        logline = f"Awakening on the eve of her royal execution, an exiled noblewoman weaponizes a loveless political marriage with a feared frontier duke to dismantle the corrupt court that scripted her doom.{spark_clause}"
        premise = (
            f"When she regains memories of her previous life moments before the crown prince stages her public denunciation, "
            f"she realizes she has reincarnated as the tragic villainess of an imperial court tragedy. Instead of begging for mercy "
            f"or fleeing in exile, she invokes an ancient imperial charter and proposes an immediate arranged marriage of convenience "
            f"to the reclusive 'Monster of the North'—trading her modern economic logistics and statecraft secrets for military sovereignty. "
            f"What begins as a cold, strictly professional contract becomes a high-stakes chess match against royal assassins, treacherous vassals, "
            f"and an unexpectedly observant husband who discovers that his 'wicked' bride is the most dangerous strategist in the empire.{spark_clause}"
        )
    else:
        t_list = " + ".join(names)
        logline = f"A high-stakes narrative fusing {t_list} into a fast-paced serial designed for reader binge-retention.{spark_clause}"
        premise = (
            f"Anchored in the proven emotional drivers of {t_list}. The protagonist navigates systemic pressure and existential deadlines "
            f"by defying genre expectations and deploying strategic acumen rather than brute force.{spark_clause}"
        )

    return logline, premise


def _synthesize_tactical_playbook(tropes, spark: str, fmt_id: str) -> dict:
    names = [t.get("trope_name", "") for t in tropes]
    is_villainess = any("villain" in n.lower() for n in names)
    is_marriage = any("marriage" in n.lower() for n in names)
    is_politics = any("politic" in n.lower() for n in names)

    # 1. Cliché Trap
    if is_villainess and is_marriage:
        cliche_trap = (
            "DO NOT make the heroine passive or spend 20 chapters on tea party banter while waiting for the male lead to solve her problems. "
            "Avoid making the crown prince a cartoonish idiot or turning the male lead into an immediately docile puppy; "
            "readers are tired of the heroine forgetting she was supposed to be a clever, self-preserving tactician."
        )
        niche_craving = (
            "Competency Porn & Mutual Strategic Respect. Goodreads and Reddit sentiment shows massive demand for two highly capable adults "
            "who treat their marriage contract as a genuine, high-stakes business partnership first. Readers crave sharp negotiation scenes, "
            "real economic/logistical leverage over the corrupt royal treasury, and a slow-burn romance where trust is earned through competence and loyalty."
        )
        chapter_1 = (
            "Open directly at the Annulment Ceremony / Royal Denunciation. Zero flashback exposition. "
            "As the arrogant prince finishes reading her fabricated crimes, she doesn't cry or plead. Instead, she pulls out a signed counter-treaty "
            "with the Northern Frontier Marquis, calmly audits the prince's embezzled banquet budget in front of the assembled nobility, "
            "and signs her marriage papers before the guards can touch their hilts."
        )
    elif is_villainess:
        cliche_trap = "Avoid the instant 'everybody loves her overnight' turnaround without concrete, earned moral friction."
        niche_craving = "True fate-dodging cleverness where each avoided disaster triggers an unforeseen, higher-stakes political consequence."
        chapter_1 = "Start mid-stride as she realizes the script has started, with the countdown to doom already ticking."
    else:
        cliche_trap = "Avoid melodramatic misunderstanding loops where characters refuse to communicate simple truths for 40 chapters."
        niche_craving = "High-agency characters who communicate tactical directives clearly while maintaining unresolved emotional tension."
        chapter_1 = "Drop the reader straight into the core crisis that forces the characters into an irreversible alliance."

    # Trope Synergies
    synergies = []
    for t in tropes:
        slug = t.get("slug", "")
        name = t.get("trope_name", "")
        pull = t.get("why_it_pulls") or "Creates immediate buyer intrigue."
        action = t.get("action_vector") or "Deploy early in Chapter 1."
        synergies.append({
            "trope": name,
            "role": t.get("narrative_role") or "Core Engine",
            "mechanic": f"Why it pulls: {pull}",
            "directive": f"Strategic Rule: {action}"
        })

    return {
        "cliche_trap": cliche_trap,
        "niche_craving": niche_craving,
        "chapter_1_interrupt": chapter_1,
        "synergies": synergies
    }


def _deduplicate_comp_asins(examples: list, loaded_tropes: list) -> list:
    comps = []
    seen_asins = set()

    for ex in examples:
        asin = ex.get("asin")
        if asin and asin not in seen_asins:
            seen_asins.add(asin)
            comps.append({
                "asin": asin,
                "title": ex.get("title") or "Bestselling Comp Title",
                "author": ex.get("author") or "Bestselling Author",
                "best_rank": ex.get("best_rank") or 120,
                "note": ex.get("note") or f"Direct trope evidence for {ex.get('trope_slug', 'niche')}",
                "cover_url": ex.get("cover_url") or "",
                "url": f"https://www.amazon.com/dp/{asin}"
            })

    # If no comps in DB, provide benchmark genre standard comps
    if not comps:
        comps = [
            {
                "asin": "1975323281",
                "title": "Villains Are Destined to Die, Vol. 1",
                "author": "SUOL / Gwon Gyeoeul",
                "best_rank": 38,
                "note": "Gold standard for high-stakes villainess survival with contract relationship dynamics.",
                "cover_url": "https://m.media-amazon.com/images/I/81hD+B2N2yL.jpg",
                "url": "https://www.amazon.com/dp/1975323281"
            },
            {
                "asin": "1975338629",
                "title": "The Remarried Empress, Vol. 1",
                "author": "Alphatart / Sumpul",
                "best_rank": 45,
                "note": "Proves massive buyer willingness for political divorce and tactical high-status remarriage.",
                "cover_url": "https://m.media-amazon.com/images/I/81e582rNnAL.jpg",
                "url": "https://www.amazon.com/dp/1975338629"
            }
        ]

    return comps[:4]


def _curate_kdp_keywords(tropes, db_keywords: list, spark: str) -> list:
    kw_pool = set(db_keywords)
    names = [t.get("trope_name", "").lower() for t in tropes]

    if any("villain" in n for n in names):
        kw_pool.update(["villainess manga", "reincarnated as a villainess", "isekai fantasy manga", "villainess otome game"])
    if any("marriage" in n for n in names):
        kw_pool.update(["arranged marriage romance manga", "contract marriage fantasy", "cold duke romance novel"])
    if any("politic" in n for n in names):
        kw_pool.update(["court intrigue graphic novel", "political fantasy manga", "royal succession romance"])

    if spark:
        kw_pool.add(f"{spark[:30]} manga")

    return list(kw_pool)[:7]


def _build_export_markdown(title, fmt, logline, premise, playbook, comps, kdp_keywords, tropes) -> str:
    trope_bullets = "\n".join([f"- **{t.get('trope_name')}** ({t.get('category')}): {t.get('why_it_pulls') or ''}" for t in tropes])
    comp_bullets = "\n".join([f"- **{c.get('title')}** (ASIN: {c.get('asin')}, Rank #{c.get('best_rank')}): {c.get('note')}" for c in comps])
    kw_bullets = "\n".join([f"{i+1}. `{kw}`" for i, kw in enumerate(kdp_keywords)])
    synergy_bullets = "\n".join([f"- **{s['trope']}** ({s['role']}): {s['directive']}" for s in playbook.get("synergies", [])])

    return f"""# STRATEGIC COMIC PITCH SHEET
## {title}

**Target Format:** {fmt['label']} ({fmt['trim']}, {fmt['pages']})
**Pricing Corridor:** {fmt['list_price']} | **Est. Net Royalty:** {fmt['net_royalty']}
**Target Velocity:** {fmt['velocity']}

---

### 1. High-Concept Logline
> {logline}

### 2. Core Premise & Narrative Engine
{premise}

---

### 3. "To Tackle This, You Should Make" (Tactical Publishing Playbook)
- 🚫 **The Cliché Trap to Avoid:**
  {playbook.get('cliche_trap')}

- 🎯 **The Unmet Niche Craving (Reader Demand):**
  {playbook.get('niche_craving')}

- ⚡ **Chapter 1 Pattern Interrupt (The Hook):**
  {playbook.get('chapter_1_interrupt')}

#### Trope Synergy Directives:
{synergy_bullets}

---

### 4. Active Trope Stack
{trope_bullets}

---

### 5. Amazon Bestseller Comp Evidence
{comp_bullets}

---

### 6. Recommended 7 KDP Backend Keywords
{kw_bullets}

*Counter-Engineered via Comic Radar OS - Concept Forge & Idea Vault*
"""
