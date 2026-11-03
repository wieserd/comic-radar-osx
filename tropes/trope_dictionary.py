"""
Comic Radar OS - Trope Dictionary Engine (trope_dictionary.py)
Search, fuzzy matching, "not a trope" classification, dossier assembly,
self-growing trope harvesting from ASIN Lab runs, and example-ASIN derivation
from real scanned bestseller data (knowledge_tropes.db + live_telemetry.db).
"""
import re
import logging

from db.db_knowledge import (
    get_all_tropes_knowledge,
    get_trope_knowledge,
    get_trope_examples,
    upsert_trope_example,
    upsert_discovered_trope,
)
from db.db_trope_dictionary import log_search_miss
from tropes.trope_search import run_search, best_match, MATCH_MIN, RELATED_MIN
from seeds.data_seeds_trope_builder import WORK_CREATORS
from seeds.data_seeds_trope_facets import TYPES, GENRES, AUDIENCES, CROSS_GENRE, SEARCH_WORD_FILTERS

logger = logging.getLogger("comic_radar.trope_dictionary")

RESOLVE_MIN = 0.85  # minimum score to map a free-text trope label onto a dictionary entry (strict: avoids false links)

# Padding tropes trope_engine.py inserts when no specific signal matched (not evidence of a real trope).
ENGINE_FILLER_TROPES = {
    "heroic journey / protagonist arc",
    "high-contrast visual storytelling",
    "category immersion & worldbuilding",
}

# Words that are commonly searched but are not narrative tropes.
NON_TROPE_VOCAB = {
    "genre": {
        "label": "a genre", "words": ["horror", "romance", "fantasy", "sci-fi", "scifi", "science fiction", "mystery",
                                       "thriller", "comedy", "action", "adventure", "drama", "superhero", "isekai",
                                       "shonen", "shounen", "shojo", "shoujo", "seinen", "josei", "yuri", "yaoi", "bl",
                                       "boys love", "girls love", "litrpg", "cyberpunk", "noir", "western", "historical"],
        "hint": {"horror": "Horror & Dark Fantasy", "romance": "Romance & Drama", "yuri": "Romance & Drama",
                 "bl": "Romance & Drama", "boys love": "Romance & Drama", "girls love": "Romance & Drama",
                 "shojo": "Romance & Drama", "shoujo": "Romance & Drama", "josei": "Romance & Drama",
                 "litrpg": "LitRPG & Progression", "isekai": "LitRPG & Progression", "fantasy": "LitRPG & Progression",
                 "cyberpunk": "Cyberpunk & Sci-Fi", "sci-fi": "Cyberpunk & Sci-Fi", "scifi": "Cyberpunk & Sci-Fi",
                 "science fiction": "Cyberpunk & Sci-Fi", "superhero": "Superhero & Street Noir", "noir": "Superhero & Street Noir",
                 "shonen": "Shonen & Action", "shounen": "Shonen & Action", "action": "Shonen & Action", "seinen": "Horror & Dark Fantasy"}
    },
    "format": {
        "label": "a format", "words": ["manga", "manhwa", "manhua", "webtoon", "webcomic", "graphic novel", "comic",
                                        "omnibus", "compendium", "box set", "hardcover", "paperback", "kindle", "ebook",
                                        "tankobon", "one-shot", "oneshot", "anthology", "light novel", "2-in-1"],
        "hint": {}
    },
    "audience": {
        "label": "an audience segment", "words": ["ya", "young adult", "middle grade", "kids", "children", "adult",
                                                   "teen", "all ages", "mature"],
        "hint": {"ya": "Core & Cross-Genre", "young adult": "Core & Cross-Genre", "teen": "Core & Cross-Genre"}
    },
    "setting": {
        "label": "a setting", "words": ["tokyo", "japan", "korea", "school", "high school", "academy", "space", "city",
                                         "village", "castle", "kingdom", "apocalypse", "post-apocalyptic", "underworld"],
        "hint": {"space": "Cyberpunk & Sci-Fi", "apocalypse": "LitRPG & Progression", "school": "Core & Cross-Genre",
                 "high school": "Core & Cross-Genre", "academy": "Shonen & Action", "kingdom": "Romance & Drama"}
    },
    "subject": {
        "label": "a subject or creature type", "words": ["vampire", "vampires", "zombie", "zombies", "werewolf", "ghost",
                                                          "demon", "demons", "dragon", "dragons", "robot", "robots", "alien",
                                                          "aliens", "witch", "witches", "ninja", "samurai", "pirate", "pirates"],
        "hint": {"vampire": "Horror & Dark Fantasy", "vampires": "Horror & Dark Fantasy", "zombie": "Horror & Dark Fantasy",
                 "zombies": "Horror & Dark Fantasy", "werewolf": "Horror & Dark Fantasy", "ghost": "Horror & Dark Fantasy",
                 "demon": "Horror & Dark Fantasy", "demons": "Horror & Dark Fantasy", "robot": "Cyberpunk & Sci-Fi",
                 "robots": "Cyberpunk & Sci-Fi", "alien": "Cyberpunk & Sci-Fi", "aliens": "Cyberpunk & Sci-Fi",
                 "dragon": "Core & Cross-Genre", "dragons": "Core & Cross-Genre", "witch": "Core & Cross-Genre",
                 "witches": "Core & Cross-Genre", "ninja": "Shonen & Action", "samurai": "Shonen & Action",
                 "pirate": "Shonen & Action", "pirates": "Shonen & Action"}
    },
}

def _norm(text: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s/-]", " ", (text or "").lower())).strip()

def _summary(t: dict) -> dict:
    return {
        "slug": t["slug"], "trope_name": t["trope_name"], "category": t["category"],
        "narrative_role": t.get("narrative_role"), "buyer_search_intent": t.get("buyer_search_intent"),
        "frequency_score": t.get("frequency_score", 0), "kdp_safe": bool(t.get("kdp_safe", 1)),
        "description": t.get("description", ""), "source": t.get("source") or "seed",
        "trope_type": t.get("trope_type") or "", "genres": t.get("genres") or [], "audience": t.get("audience") or "",
    }

def _active_tropes() -> list:
    """All tropes except dismissed ones."""
    return [t for t in get_all_tropes_knowledge() if t.get("source") != "dismissed"]

def classify_query(query: str):
    q = _norm(query)
    for kind, spec in NON_TROPE_VOCAB.items():
        for w in spec["words"]:
            if q == w or (len(w) > 3 and re.search(r"\b" + re.escape(w) + r"\b", q) and len(q.split()) <= 3):
                return {"kind": kind, "label": spec["label"], "term": w, "category_hint": spec["hint"].get(w)}
    return None

SHOW_SOURCES = {"builtin": ("seed",), "user": ("user",), "discovered": ("discovered",)}

def _facet_match(t: dict, f: dict, skip: str = None) -> bool:
    if skip != "type" and f.get("type") and t.get("trope_type") != f["type"]:
        return False
    if skip != "genre" and f.get("genres"):
        g = t.get("genres") or []
        if not any((x == CROSS_GENRE and not g) or x in g for x in f["genres"]):
            return False
    if skip != "audience" and f.get("audience") and t.get("audience") != f["audience"]:
        return False
    if skip != "show" and f.get("show") in SHOW_SOURCES and (t.get("source") or "seed") not in SHOW_SOURCES[f["show"]]:
        return False
    if f.get("category") and (t.get("category") or "").lower() != f["category"].lower():
        return False
    return True

def _facet_counts(pool: list, f: dict) -> dict:
    """Chip counts: each dimension is counted with all *other* active filters applied."""
    out = {"types": {x: 0 for x in TYPES}, "genres": {x: 0 for x in GENRES + [CROSS_GENRE]},
           "audiences": {x: 0 for x in AUDIENCES}, "show": {"builtin": 0, "user": 0, "discovered": 0}}
    for t in pool:
        if _facet_match(t, f, skip="type") and t.get("trope_type") in out["types"]:
            out["types"][t["trope_type"]] += 1
        if _facet_match(t, f, skip="genre"):
            for g in (t.get("genres") or [CROSS_GENRE]):
                if g in out["genres"]:
                    out["genres"][g] += 1
        if _facet_match(t, f, skip="audience") and t.get("audience") in out["audiences"]:
            out["audiences"][t["audience"]] += 1
        if _facet_match(t, f, skip="show"):
            for key, sources in SHOW_SOURCES.items():
                if (t.get("source") or "seed") in sources:
                    out["show"][key] += 1
    return out

def _word_filter(q: str):
    """A search text that is exactly a genre/type/audience word becomes that filter."""
    n = _norm(q)
    for dim, words in SEARCH_WORD_FILTERS.items():
        if n in words:
            return dim, words[n]
    return None

def search_tropes(query: str = "", category: str = None, log_miss: bool = False, trope_type: str = None,
                  genres: list = None, audience: str = None, show: str = None) -> dict:
    all_tropes = _active_tropes()
    f = {"type": trope_type or None, "genres": [g for g in (genres or []) if g], "audience": audience or None,
         "show": show if show in SHOW_SOURCES else None, "category": category if category and category.lower() not in ("all",) else None}
    if f["category"] and f["category"].lower() == "discovered":   # legacy tab value
        f["category"], f["show"] = None, "discovered"
    q = (query or "").strip()
    applied = None
    wf = _word_filter(q) if q else None
    if wf:
        dim, value = wf
        if dim == "genre" and value not in f["genres"]:
            f["genres"].append(value)
        elif dim == "type":
            f["type"] = value
        elif dim == "audience":
            f["audience"] = value
        applied = {"dimension": dim, "value": value, "word": q}
        q = ""
    categories = sorted({t["category"] for t in all_tropes if t.get("source") not in ("discovered",)})
    base = {"query": q, "categories": categories, "matches": [], "related": [], "works": [], "alternatives": [],
            "classification": None, "corrected": None, "applied_filter": applied,
            "filters": {k: v for k, v in f.items() if k != "category"},
            "facet_lists": {"types": TYPES, "genres": GENRES + [CROSS_GENRE], "audiences": AUDIENCES}}
    if not q:
        pool = all_tropes
        items = sorted([t for t in pool if _facet_match(t, f)], key=lambda t: (-int(t.get("frequency_score") or 0), t["trope_name"]))
        return {**base, "matches": [_summary(t) for t in items], "facets": _facet_counts(pool, f), "found": True}

    res = run_search(q, all_tropes)
    scored, works = res["scored"], res["works"]
    top_score = scored[0][0] if scored else 0.0
    classification = classify_query(q)
    pool = [t for s, t in scored if s >= MATCH_MIN]
    matches = [dict(_summary(t), score=s) for s, t in scored if s >= MATCH_MIN and _facet_match(t, f)]
    related = [dict(_summary(t), score=s) for s, t in scored if RELATED_MIN <= s < MATCH_MIN and _facet_match(t, f)][:8]
    base.update(corrected=res["corrected"], works=attach_scan_asins(works), facets=_facet_counts(pool, f))

    if log_miss and not pool and not works:
        log_search_miss(q)
    # A format/setting word only counts as found if it is (almost) a direct trope name or alias.
    if classification and top_score < 0.9 and not works:
        return {**base, **suggest_alternatives(q, scored, classification), "related": related, "found": False}
    if pool or works:
        return {**base, "matches": matches, "related": related, "found": True}
    return {**base, **suggest_alternatives(q, scored, classification), "related": related, "found": False}

def suggest_alternatives(query: str, scored: list, classification=None) -> dict:
    min_score = 0.7 if classification else 0.5
    did_you_mean = [] if (classification and classification["kind"] == "format") else \
        [dict(_summary(t), score=s) for s, t in scored[:5] if s >= min_score]
    neighbours = []
    hint = classification.get("category_hint") if classification else None
    if not hint and did_you_mean:
        hint = did_you_mean[0]["category"]
    if hint:
        neighbours = [_summary(t) for _, t in scored if t["category"] == hint][:4]
    if not did_you_mean and not neighbours:
        neighbours = [_summary(t) for t in sorted(_active_tropes(), key=lambda t: -int(t.get("frequency_score") or 0))[:4]]
    if classification:
        message = f"\"{query}\" looks like {classification['label']}, not a narrative trope."
        message += f" Common tropes in {hint}:" if hint else " Most-used tropes in the dictionary:"
    elif did_you_mean:
        message = f"No trope named \"{query}\" in the dictionary yet. Did you mean:"
    else:
        message = f"No trope or close match for \"{query}\" in the dictionary yet. Most-used tropes:"
    return {"classification": classification, "message": message,
            "alternatives": did_you_mean, "category_neighbours": neighbours, "category_hint": hint}

def resolve_trope(name: str):
    """Maps any trope label (e.g. from trope_engine output) to a dictionary slug, or None."""
    if not name:
        return None
    score, trope = best_match(name, _active_tropes())
    return trope["slug"] if trope and score >= RESOLVE_MIN else None

def get_trope_dossier(slug: str):
    t = get_trope_knowledge(slug)
    if not t:
        return None
    cases = [{**c, "creator": c.get("creator") or WORK_CREATORS.get((c.get("work") or "").lower(), "")}
             for c in (t.get("case_studies") or []) if c.get("work")]
    return {
        **_summary(t),
        "title": t["trope_name"],
        "subtitle": f"{t.get('narrative_role') or 'Narrative Trope'} • {t.get('buyer_search_intent') or ''}".strip(" •"),
        "badgeColor": "var(--neon-purple)" if t.get("source") == "discovered" else ("var(--neon-gold)" if t.get("source") == "user" else "var(--neon-cyan)"),
        "icon": "book-a",
        "definition": t.get("description") or f"Narrative trope: {t['trope_name']}.",
        "why_it_pulls": t.get("why_it_pulls") or "Not yet documented. This trope was detected automatically and is pending review.",
        "examples": [{"work": f"{c['work']} — {c['creator']}" if c.get("creator") else c["work"], "detail": c.get("detail", "")}
                     for c in cases] or [{"work": "No case studies yet", "detail": "Add case studies with the Edit button."}],
        "action_vector": t.get("action_vector") or "Review this trope and add guidance before relying on it.",
        "blurb_hook_example": t.get("blurb_hook_example", ""),
        "recommended_pairings": t.get("recommended_pairings", []),
        "kdp_keywords": t.get("kdp_keywords", []),
        "aliases": t.get("aliases", []),
        "case_studies": cases,
        "works_in_scans": [w for w in (find_scanned_work(c.get("work", "")) for c in cases) if w],
        "example_asins": get_trope_examples(t["slug"], limit=3),
    }

def find_scanned_work(work: str):
    """Best-ranked scanned ASIN whose title contains the work's title (real scan data only)."""
    title = re.sub(r"\s*\([^)]*\)\s*$", "", (work or "")).strip()
    if len(title) < 4:
        return None
    from db.db_telemetry import get_telemetry_connection
    conn = get_telemetry_connection()
    row = conn.execute("""
    SELECT asin, title, image_url, MIN(rank) AS rank FROM items
    WHERE LOWER(title) LIKE ? AND asin IS NOT NULL AND asin != '' GROUP BY asin ORDER BY rank ASC LIMIT 1
    """, (f"%{title.lower()}%",)).fetchone()
    conn.close()
    if not row:
        return None
    return {"work": work, "asin": row["asin"], "title": row["title"], "cover_url": row["image_url"], "best_rank": row["rank"]}

def attach_scan_asins(works: list) -> list:
    for w in works:
        w["scan"] = find_scanned_work(w.get("work", ""))
    return works

def _slugify(name: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", (name or "").lower())).strip("-")

def harvest_tropes_from_asin(intel: dict) -> dict:
    """Links an analyzed ASIN to its tropes and registers unknown tropes as 'discovered'.
    Generic padding tropes that trope_engine adds when nothing specific matched are resolved
    for display but never stored as discoveries or used as evidence for example ASINs."""
    product = (intel or {}).get("product") or {}
    asin = product.get("asin")
    linked, discovered = [], []
    for tr in (intel or {}).get("story_tropes", []) or []:
        name = tr.get("trope") or ""
        if not name:
            linked.append(None)
            continue
        if name.strip().lower() in ENGINE_FILLER_TROPES:
            # Padding labels are only linked when they are (almost) an exact dictionary name/alias.
            score, trope = best_match(name, _active_tropes())
            linked.append(trope["slug"] if trope and score >= 0.95 else None)
            continue
        slug = resolve_trope(name)
        if not slug:
            slug = _slugify(name)
            if upsert_discovered_trope(slug, name, tr.get("category", "Discovered"), tr.get("description", ""), [name.lower()]):
                discovered.append(slug)
        if asin:
            try:
                rank = int(product.get("bsr_rank")) if product.get("bsr_rank") else None
            except (TypeError, ValueError):
                rank = None
            upsert_trope_example(slug, {"asin": asin, "title": product.get("title", ""), "author": product.get("author", ""),
                                        "cover_url": product.get("cover_url", ""), "rank": rank, "url": product.get("url", "")},
                                 source="asin_lab", note="Analyzed in ASIN Lab")
        linked.append(slug)
    return {"linked": linked, "discovered": discovered}

def refresh_trope_examples() -> dict:
    """Matches trope title signals against every scanned bestseller title and stores real example ASINs."""
    from db.db_telemetry import get_telemetry_connection
    conn = get_telemetry_connection()
    c = conn.cursor()
    c.execute("""
    SELECT asin, title, author, image_url, url, MIN(rank) AS rank
    FROM items WHERE asin IS NOT NULL AND asin != '' GROUP BY asin
    """)
    items = [dict(r) for r in c.fetchall()]
    conn.close()

    counts = {}
    for t in get_all_tropes_knowledge():
        signals = [s.lower() for s in t.get("title_signals", []) if s]
        if not signals:
            continue
        hits = 0
        for it in items:
            title = (it.get("title") or "").lower()
            if any(re.search(r"\b" + re.escape(sig) + r"\b", title) for sig in signals):
                upsert_trope_example(t["slug"], it, source="scan", note="Charted in a bestseller scan")
                hits += 1
        counts[t["slug"]] = hits
    return {"scanned_items": len(items), "examples_per_trope": counts}


DUPLICATE_MIN = 0.78  # suggestion threshold for the duplicate review panel (human decides)

def find_duplicates() -> list:
    """User/discovered tropes that strongly overlap a built-in trope (excluding ignored pairs)."""
    from db.db_trope_dictionary import ignored_duplicate_pairs
    ignored = ignored_duplicate_pairs()
    active = _active_tropes()
    builtin = [t for t in active if (t.get("source") or "seed") == "seed"]
    others = [t for t in active if t.get("source") in ("user", "discovered")]
    pairs = []
    for t in others:
        candidates = [b for b in builtin if b["slug"] != t["slug"]]
        score, match = best_match(t["trope_name"], candidates)
        if match and score >= DUPLICATE_MIN and tuple(sorted((t["slug"], match["slug"]))) not in ignored:
            pairs.append({"trope": _summary(t), "match": _summary(match), "score": score})
    return sorted(pairs, key=lambda p: -p["score"])
