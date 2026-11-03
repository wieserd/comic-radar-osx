"""
Comic Radar OS - Trope Dictionary user data (db_trope_dictionary.py)
Missed-search queue, user-created / user-edited tropes (protected from re-seeding via source='user'),
and review actions for auto-discovered tropes (accept / merge / dismiss).
All data lives in data/knowledge_tropes.db.
"""
import json
import re

from db.db_knowledge import get_tropes_connection, get_trope_knowledge

PROTECTED_SOURCES = ("user", "dismissed")


def normalize_term(term: str) -> str:
    return re.sub(r"\s+", " ", re.sub(r"[^\w\s'-]", " ", (term or "").lower())).strip()


def slugify(name: str) -> str:
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", (name or "").lower())).strip("-")


# ----------------- MISSED SEARCHES -----------------
def log_search_miss(term: str) -> None:
    norm = normalize_term(term)
    if len(norm) < 2:
        return
    conn = get_tropes_connection()
    conn.execute("""
    INSERT INTO trope_search_misses (term_norm, term) VALUES (?, ?)
    ON CONFLICT(term_norm) DO UPDATE SET hit_count = hit_count + 1, last_seen = CURRENT_TIMESTAMP, term = excluded.term
    """, (norm, term.strip()))
    conn.commit()
    conn.close()


def list_search_misses(status: str = "open", limit: int = 100) -> list:
    conn = get_tropes_connection()
    rows = conn.execute("""
    SELECT term_norm, term, hit_count, status, first_seen, last_seen FROM trope_search_misses
    WHERE status = ? ORDER BY hit_count DESC, last_seen DESC LIMIT ?
    """, (status, limit)).fetchall()
    conn.close()
    return [dict(r) for r in rows]


def set_miss_status(term: str, status: str) -> bool:
    conn = get_tropes_connection()
    cur = conn.execute("UPDATE trope_search_misses SET status = ? WHERE term_norm = ?", (status, normalize_term(term)))
    conn.commit()
    conn.close()
    return cur.rowcount > 0


# ----------------- USER-CREATED / EDITED TROPES -----------------
def _clean_list(value) -> list:
    if isinstance(value, str):
        value = [v for v in re.split(r"[,\n]", value)]
    return [str(v).strip() for v in (value or []) if str(v).strip()]


def _clean_cases(value) -> list:
    cases = []
    for c in value or []:
        if isinstance(c, dict) and (c.get("work") or "").strip():
            cases.append({"work": c["work"].strip(), "creator": (c.get("creator") or "").strip(),
                          "detail": (c.get("detail") or "").strip()})
    return cases


def build_trope_row(data: dict, base: dict = None) -> dict:
    """Normalized row from user/import data. Keys missing in data fall back to base (existing trope)."""
    base = base or {}
    def txt(key, default=""):
        return (data.get(key) if data.get(key) is not None else base.get(key)) or default
    def lst(key, cleaner=_clean_list):
        return cleaner(data[key]) if key in data else base.get(key, [])
    kdp = data.get("kdp_safe", base.get("kdp_safe", 1))
    return {
        "trope_name": (data.get("trope_name") or base.get("trope_name") or "").strip(),
        "category": (txt("category") or "User Defined").strip(),
        "narrative_role": txt("narrative_role"),
        "buyer_search_intent": txt("buyer_search_intent"),
        "frequency_score": max(0, min(100, int(data.get("frequency_score") or base.get("frequency_score") or 70))),
        "kdp_safe": 1 if kdp in (True, 1, "1", "true", "True", None) else 0,
        "description": txt("description"),
        "why_it_pulls": txt("why_it_pulls"),
        "action_vector": txt("action_vector"),
        "blurb_hook_example": txt("blurb_hook_example"),
        "aliases": lst("aliases"),
        "recommended_pairings": lst("recommended_pairings"),
        "kdp_keywords": lst("kdp_keywords"),
        "case_studies": lst("case_studies", _clean_cases),
        "title_signals": lst("title_signals"),
        **_facets(data, base),
    }


def _facets(data: dict, base: dict) -> dict:
    """Validated type / genres / audience; missing values fall back to the existing trope, then to derivation."""
    from seeds.data_seeds_trope_facets import normalize_type, normalize_genre, normalize_audience, derive_facets
    d_type, d_genres, d_aud = derive_facets(data.get("category") or base.get("category"),
                                            data.get("narrative_role") or base.get("narrative_role"),
                                            data.get("trope_name") or base.get("trope_name"),
                                            data.get("kdp_safe", base.get("kdp_safe", 1)))
    t = normalize_type(data.get("trope_type") or data.get("type")) or base.get("trope_type") or d_type
    if "genres" in data:
        raw = data["genres"] if isinstance(data["genres"], list) else _clean_list(data["genres"])
        genres = list(dict.fromkeys(g for g in (normalize_genre(x) for x in raw) if g))
    else:
        genres = base.get("genres") if base.get("trope_type") else d_genres
    a = normalize_audience(data.get("audience")) or base.get("audience") or d_aud
    return {"trope_type": t, "genres": genres or [], "audience": a}


def write_trope_row(conn, slug: str, row: dict, exists: bool) -> None:
    """INSERT or UPDATE a trope as source='user' on the given connection (caller commits)."""
    j = lambda v: json.dumps(v, ensure_ascii=False)
    vals = (row["trope_name"], row["category"], row["narrative_role"], row["buyer_search_intent"], row["frequency_score"],
            row["kdp_safe"], row["description"], row["why_it_pulls"], row["action_vector"], row["blurb_hook_example"],
            j(row["aliases"]), j(row["recommended_pairings"]), j(row["kdp_keywords"]), j(row["case_studies"]),
            j(row["title_signals"]), row["trope_type"], j(row["genres"]), row["audience"])
    if exists:
        conn.execute("""
        UPDATE tropes_knowledge SET trope_name=?, category=?, narrative_role=?, buyer_search_intent=?, frequency_score=?,
            kdp_safe=?, description=?, why_it_pulls=?, action_vector=?, blurb_hook_example=?, aliases_json=?,
            recommended_pairings_json=?, kdp_keywords_json=?, case_studies_json=?, title_signals_json=?,
            trope_type=?, genres_json=?, audience=?, source='user', updated_at=CURRENT_TIMESTAMP
        WHERE slug=?
        """, vals + (slug,))
    else:
        conn.execute("""
        INSERT INTO tropes_knowledge (trope_name, category, narrative_role, buyer_search_intent, frequency_score, kdp_safe,
            description, why_it_pulls, action_vector, blurb_hook_example, aliases_json, recommended_pairings_json,
            kdp_keywords_json, case_studies_json, title_signals_json, trope_type, genres_json, audience, slug, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'user')
        """, vals + (slug,))


def save_user_trope(data: dict, slug: str = None) -> dict:
    """Creates (slug=None) or updates a trope. The row is marked source='user' so re-seeding never overwrites it."""
    name = (data.get("trope_name") or "").strip()
    if not name:
        raise ValueError("Trope name is required.")
    existing = get_trope_knowledge(slug) if slug else None
    if slug and not existing:
        raise ValueError(f"Trope '{slug}' not found.")
    if not slug:
        slug = slugify(name)
        if get_trope_knowledge(slug):
            raise ValueError(f"A trope with the slug '{slug}' already exists. Edit it instead.")
    row = build_trope_row(data, existing)
    conn = get_tropes_connection()
    write_trope_row(conn, slug, row, exists=bool(existing))
    conn.commit()
    conn.close()
    if data.get("from_miss"):
        set_miss_status(data["from_miss"], "created")
    return get_trope_knowledge(slug)


# ----------------- DISCOVERED-TROPE REVIEW -----------------
def accept_trope(slug: str) -> bool:
    conn = get_tropes_connection()
    cur = conn.execute("UPDATE tropes_knowledge SET source='user', updated_at=CURRENT_TIMESTAMP WHERE slug=? AND source='discovered'", (slug,))
    conn.commit()
    conn.close()
    return cur.rowcount > 0


def dismiss_trope(slug: str) -> bool:
    """Hides a discovered/user trope. The row is kept (source='dismissed') so ASIN Lab runs don't re-add it."""
    conn = get_tropes_connection()
    cur = conn.execute("UPDATE tropes_knowledge SET source='dismissed', updated_at=CURRENT_TIMESTAMP WHERE slug=? AND source IN ('discovered', 'user')", (slug,))
    conn.commit()
    conn.close()
    return cur.rowcount > 0


def merge_trope(source_slug: str, target_slug: str) -> bool:
    """Folds a trope into another: its name and aliases become aliases of the target, examples move over."""
    src, tgt = get_trope_knowledge(source_slug), get_trope_knowledge(target_slug)
    if not src or not tgt or source_slug == target_slug:
        return False
    aliases = list(dict.fromkeys((tgt.get("aliases") or []) + [src["trope_name"].lower()] + (src.get("aliases") or [])))
    conn = get_tropes_connection()
    conn.execute("UPDATE tropes_knowledge SET aliases_json=?, source='user', updated_at=CURRENT_TIMESTAMP WHERE slug=?",
                 (json.dumps(aliases, ensure_ascii=False), target_slug))
    conn.execute("UPDATE OR IGNORE trope_asin_examples SET trope_slug=? WHERE trope_slug=?", (target_slug, source_slug))
    conn.execute("DELETE FROM trope_asin_examples WHERE trope_slug=?", (source_slug,))
    conn.execute("UPDATE tropes_knowledge SET source='dismissed', updated_at=CURRENT_TIMESTAMP WHERE slug=?", (source_slug,))
    conn.commit()
    conn.close()
    return True


# ----------------- DUPLICATE REVIEW -----------------
def _pair(a: str, b: str) -> tuple:
    return tuple(sorted((a, b)))


def ignored_duplicate_pairs() -> set:
    conn = get_tropes_connection()
    rows = conn.execute("SELECT slug_a, slug_b FROM trope_duplicate_ignores").fetchall()
    conn.close()
    return {(r[0], r[1]) for r in rows}


def ignore_duplicate(slug: str, other: str) -> bool:
    a, b = _pair(slug, other)
    conn = get_tropes_connection()
    conn.execute("INSERT OR IGNORE INTO trope_duplicate_ignores (slug_a, slug_b) VALUES (?, ?)", (a, b))
    conn.commit()
    conn.close()
    return True


def link_as_pairing(slug: str, other: str) -> bool:
    """Keeps both tropes and lists the other as a recommended pairing of `slug` (which becomes a user trope)."""
    src, tgt = get_trope_knowledge(slug), get_trope_knowledge(other)
    if not src or not tgt:
        return False
    pairings = list(dict.fromkeys((src.get("recommended_pairings") or []) + [tgt["trope_name"]]))
    conn = get_tropes_connection()
    conn.execute("UPDATE tropes_knowledge SET recommended_pairings_json=?, source='user', updated_at=CURRENT_TIMESTAMP WHERE slug=?",
                 (json.dumps(pairings, ensure_ascii=False), slug))
    conn.commit()
    conn.close()
    return ignore_duplicate(slug, other)
