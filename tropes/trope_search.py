"""
Comic Radar OS - Trope Search Engine (trope_search.py)
Full-field weighted search over the Trope Dictionary with:
- word-level spelling correction against a vocabulary built from the dictionary itself,
- compound handling (world building == world-building == worldbuilding),
- a small editable synonym map,
- a works/creators index derived from trope case studies (One Piece, Oda, ...).
"""
import re
import difflib

from seeds.data_seeds_trope_builder import WORK_CREATORS

FIELD_WEIGHTS = {
    "name": 1.0, "aliases": 0.95, "works": 0.8, "role": 0.6, "category": 0.55,
    "keywords": 0.55, "text": 0.45, "pairings": 0.35,
}
MATCH_MIN = 0.7      # >= : shown as direct matches
RELATED_MIN = 0.5    # >= : shown as related tropes
SYNONYM_PENALTY = 0.85
CORRECTION_PENALTY = 0.95

# Editable synonym map (query term -> alternative phrasings searched with a small penalty).
SYNONYMS = {
    "worldbuilding": ["setting", "lore", "world design"],
    "lore": ["worldbuilding", "history"],
    "setting": ["worldbuilding", "world"],
    "romance": ["love story", "romantic"],
    "love story": ["romance"],
    "love": ["romance"],
    "funny": ["comedy", "gag"],
    "scary": ["horror"],
    "creepy": ["horror"],
    "sad": ["tearjerker", "tragedy"],
    "villain": ["antagonist", "villain protagonist"],
    "antagonist": ["villain"],
    "mc": ["protagonist", "hero"],
    "protagonist": ["hero"],
    "op": ["overpowered"],
    "power system": ["magic system"],
    "magic system": ["hard magic"],
    "fight": ["battle", "combat"],
    "battle": ["fight", "combat"],
    "friendship": ["found family", "friends"],
    "family": ["found family", "parent", "siblings"],
    "spaceship": ["space", "starship"],
}


def norm(text: str) -> str:
    t = (text or "").lower().replace("'", "").replace("’", "")
    t = re.sub(r"[^\w\s]", " ", t)
    return re.sub(r"\s+", " ", t).strip()


def squash(text: str) -> str:
    return norm(text).replace(" ", "")


def _tokens(text: str) -> list:
    return [t for t in norm(text).split(" ") if t]


def _creator_for(case: dict) -> str:
    return (case.get("creator") or WORK_CREATORS.get((case.get("work") or "").lower(), "")).strip()


def build_index(tropes: list) -> dict:
    """Builds per-trope searchable fields, a vocabulary for spell correction and a works index."""
    entries, vocab, works = [], set(), {}
    for t in tropes:
        cases = t.get("case_studies") or []
        fields = {
            "name": [t.get("trope_name", ""), t.get("slug", "").replace("-", " ")],
            "aliases": list(t.get("aliases") or []),
            "works": [f"{c.get('work', '')} {_creator_for(c)}" for c in cases],
            "role": [t.get("narrative_role") or "", t.get("buyer_search_intent") or ""],
            "category": [t.get("category") or ""],
            "keywords": list(t.get("kdp_keywords") or []),
            "text": [t.get("description") or "", t.get("why_it_pulls") or "", t.get("action_vector") or "",
                     " ".join(c.get("detail", "") for c in cases)],
            "pairings": list(t.get("recommended_pairings") or []),
        }
        normed = {f: [norm(v) for v in vals if v] for f, vals in fields.items()}
        entries.append({"trope": t, "fields": normed,
                        "squashed": {f: [v.replace(" ", "") for v in vals] for f, vals in normed.items()}})
        for vals in normed.values():
            for v in vals:
                vocab.update(v.split(" "))
        for a in normed["aliases"] + normed["name"]:
            if " " in a:
                vocab.add(a.replace(" ", ""))
        for c in cases:
            key = norm(c.get("work", ""))
            if not key:
                continue
            w = works.setdefault(key, {"work": c.get("work"), "creator": _creator_for(c), "tropes": []})
            if not w["creator"]:
                w["creator"] = _creator_for(c)
            w["tropes"].append({"slug": t["slug"], "trope_name": t["trope_name"], "detail": c.get("detail", "")})
    vocab.discard("")
    return {"entries": entries, "vocab": vocab, "works": works}


def correct_query(query: str, vocab: set) -> str:
    """Word-level spelling correction (only for words not already in the vocabulary)."""
    out = []
    for tok in _tokens(query):
        if tok in vocab or len(tok) < 4 or tok.isdigit():
            out.append(tok)
            continue
        close = difflib.get_close_matches(tok, vocab, n=1, cutoff=0.8)
        out.append(close[0] if close else tok)
    return " ".join(out)


def query_variants(query: str, vocab: set) -> list:
    """Returns [(phrase, penalty)] covering the raw query, its spelling correction and synonyms."""
    raw = norm(query)
    variants = {raw: 1.0}
    corrected = correct_query(raw, vocab)
    if corrected and corrected != raw:
        variants.setdefault(corrected, CORRECTION_PENALTY)
    for base, pen in list(variants.items()):
        keys = [base] + [k for k in SYNONYMS if " " not in k and k in base.split(" ")]
        for k in keys:
            for syn in SYNONYMS.get(k, []):
                phrase = syn if k == base else re.sub(r"\b" + re.escape(k) + r"\b", syn, base)
                variants.setdefault(phrase, pen * SYNONYM_PENALTY)
    return [(p, pen) for p, pen in variants.items() if p]


def _field_score(phrase: str, sq: str, ptoks: list, field: str, values: list, sq_values: list) -> float:
    w = FIELD_WEIGHTS[field]
    best = 0.0
    for v, vs in zip(values, sq_values):
        if not v:
            continue
        if phrase == v or (len(sq) >= 5 and sq == vs):
            best = max(best, w * (1.0 if field in ("name", "aliases") else 0.95))
            continue
        if re.search(r"\b" + re.escape(phrase) + r"\b", v) or (len(sq) >= 6 and sq in vs):
            best = max(best, w * 0.92)
            continue
        if field in ("name", "aliases") and re.search(r"\b" + re.escape(v) + r"\b", phrase):
            # A name/alias contained in a longer label. Short single words ("secret", "curse") are too
            # ambiguous to count; multi-word names count more when they cover most of the label.
            vt = v.split(" ")
            if len(vt) >= 2:
                best = max(best, w * (0.95 if len(vt) / max(len(ptoks), 1) >= 0.5 else 0.8))
            elif len(v) >= 8:
                best = max(best, w * 0.75)
        vtoks = set(v.split(" "))
        if ptoks:
            hits = sum(1 for t in ptoks if t in vtoks or (len(t) >= 5 and t in vs))
            cov = hits / len(ptoks)
            if cov >= 0.5:
                best = max(best, w * 0.8 * cov)
    return best


def score_entry(entry: dict, variants: list) -> float:
    best = 0.0
    for phrase, pen in variants:
        sq, ptoks = phrase.replace(" ", ""), phrase.split(" ")
        for field in FIELD_WEIGHTS:
            if field == "works" and pen < CORRECTION_PENALTY:
                continue  # synonyms never match work titles ("lore" must not pull in "Lore Olympus")
            s = _field_score(phrase, sq, ptoks, field, entry["fields"][field], entry["squashed"][field])
            best = max(best, s * pen)
        names = entry["fields"]["name"] + entry["fields"]["aliases"]
        fuzzy = max([difflib.SequenceMatcher(None, phrase, n).ratio() for n in names] or [0.0])
        if fuzzy >= 0.75 and pen >= CORRECTION_PENALTY:  # no fuzzy on synonyms ("setting" ~ "betting"), ignore weak similarity
            best = max(best, fuzzy * 0.9 * pen)
    return round(min(best, 1.0), 3)


def search_works(index: dict, variants: list, limit: int = 6) -> list:
    results = []
    for key, w in index["works"].items():
        hay = norm(f"{w['work']} {w['creator']}")
        hay_toks = set(hay.split(" "))
        best = 0.0
        for phrase, pen in variants:
            ptoks = phrase.split(" ")
            if phrase == key:
                s = 1.0
            elif re.search(r"\b" + re.escape(phrase) + r"\b", hay):
                s = 0.92
            elif ptoks and all(t in hay_toks for t in ptoks):
                s = 0.85
            else:
                s = difflib.SequenceMatcher(None, phrase, key).ratio() * 0.9
                s = s if s >= 0.75 else 0.0
            best = max(best, s * pen)
        if best >= 0.7:
            results.append({**w, "score": round(best, 3)})
    results.sort(key=lambda r: (-r["score"], -len(r["tropes"])))
    return results[:limit]


def run_search(query: str, tropes: list) -> dict:
    index = build_index(tropes)
    variants = query_variants(query, index["vocab"])
    scored = sorted(((score_entry(e, variants), e["trope"]) for e in index["entries"]), key=lambda x: -x[0])
    corrected = correct_query(norm(query), index["vocab"])
    return {
        "scored": scored,
        # Works match only the literal/corrected query (synonyms would turn "worldbuilding" into "Lore Olympus").
        "works": search_works(index, [(p, pen) for p, pen in variants if pen >= CORRECTION_PENALTY]),
        "corrected": corrected if corrected != norm(query) else None,
    }


def best_match(name: str, tropes: list):
    """(score, trope) of the best dictionary entry for a free-text trope label."""
    index = build_index(tropes)
    variants = query_variants(name, index["vocab"])
    scored = [(score_entry(e, variants), e["trope"]) for e in index["entries"]]
    return max(scored, key=lambda x: x[0]) if scored else (0.0, None)
