"""
Comic Radar OS - Trope Dictionary user data (db_trope_dictionary.py)
Missed-search queue, user-created / user-edited tropes (protected from re-seeding via source='user'),
and review actions for auto-discovered tropes (accept / merge / dismiss).
All data lives in data/knowledge_tropes.db.
"""
import json
import re

from db_knowledge import get_tropes_connection, get_trope_knowledge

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
    base = existing or {}
    row = {
        "trope_name": name,
        "category": (data.get("category") or base.get("category") or "User Defined").strip(),
        "narrative_role": (data.get("narrative_role") if data.get("narrative_role") is not None else base.get("narrative_role")) or "",
        "buyer_search_intent": (data.get("buyer_search_intent") if data.get("buyer_search_intent") is not None else base.get("buyer_search_intent")) or "",
        "frequency_score": int(data.get("frequency_score") or base.get("frequency_score") or 70),
        "description": (data.get("description") if data.get("description") is not None else base.get("description")) or "",
        "why_it_pulls": (data.get("why_it_pulls") if data.get("why_it_pulls") is not None else base.get("why_it_pulls")) or "",
        "action_vector": (data.get("action_vector") if data.get("action_vector") is not None else base.get("action_vector")) or "",
        "blurb_hook_example": (data.get("blurb_hook_example") if data.get("blurb_hook_example") is not None else base.get("blurb_hook_example")) or "",
        "aliases": _clean_list(data["aliases"]) if "aliases" in data else base.get("aliases", []),
        "recommended_pairings": _clean_list(data["recommended_pairings"]) if "recommended_pairings" in data else base.get("recommended_pairings", []),
        "kdp_keywords": _clean_list(data["kdp_keywords"]) if "kdp_keywords" in data else base.get("kdp_keywords", []),
        "case_studies": _clean_cases(data["case_studies"]) if "case_studies" in data else base.get("case_studies", []),
        "title_signals": _clean_list(data["title_signals"]) if "title_signals" in data else base.get("title_signals", []),
    }
    j = lambda v: json.dumps(v, ensure_ascii=False)
    conn = get_tropes_connection()
    if existing:
        conn.execute("""
        UPDATE tropes_knowledge SET trope_name=?, category=?, narrative_role=?, buyer_search_intent=?, frequency_score=?,
            description=?, why_it_pulls=?, action_vector=?, blurb_hook_example=?, aliases_json=?, recommended_pairings_json=?,
            kdp_keywords_json=?, case_studies_json=?, title_signals_json=?, source='user', updated_at=CURRENT_TIMESTAMP
        WHERE slug=?
        """, (row["trope_name"], row["category"], row["narrative_role"], row["buyer_search_intent"], row["frequency_score"],
              row["description"], row["why_it_pulls"], row["action_vector"], row["blurb_hook_example"], j(row["aliases"]),
              j(row["recommended_pairings"]), j(row["kdp_keywords"]), j(row["case_studies"]), j(row["title_signals"]), slug))
    else:
        conn.execute("""
        INSERT INTO tropes_knowledge (slug, trope_name, category, narrative_role, buyer_search_intent, frequency_score, kdp_safe,
            description, why_it_pulls, action_vector, blurb_hook_example, aliases_json, recommended_pairings_json,
            kdp_keywords_json, case_studies_json, title_signals_json, source)
        VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'user')
        """, (slug, row["trope_name"], row["category"], row["narrative_role"], row["buyer_search_intent"], row["frequency_score"],
              row["description"], row["why_it_pulls"], row["action_vector"], row["blurb_hook_example"], j(row["aliases"]),
              j(row["recommended_pairings"]), j(row["kdp_keywords"]), j(row["case_studies"]), j(row["title_signals"])))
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
