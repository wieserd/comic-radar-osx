"""
Comic Radar OS - Trope JSON Import / Export (trope_import.py)
- Accepts up to MAX_TROPES tropes per batch, from individual .json files. A file may hold one trope
  object, a list of trope objects, or {"tropes": [...]}; every trope counts toward the limit.
- preview_import(): validates and classifies every trope (new / existing / duplicate / invalid). Saves nothing.
- commit_import(): re-validates server-side and saves all chosen rows in ONE transaction (all or nothing).
- Imported tropes are stored as source='user' (protected from re-seeding). example_asins / source are never imported.
"""
import json
import re

from db.db_knowledge import get_tropes_connection, get_all_tropes_knowledge, get_trope_knowledge
from db.db_trope_dictionary import build_trope_row, write_trope_row, slugify, normalize_term, _clean_list, _clean_cases
from seeds.data_seeds_trope_facets import (normalize_type, normalize_genre, normalize_audience, derive_facets,
                                     TYPES, GENRES, AUDIENCES)
from tropes.trope_search import best_match

SCHEMA_ID = "comic-radar-trope/1"
MAX_TROPES = 100
MAX_FILE_BYTES = 256 * 1024
MAX_LIST_ITEMS = 50
MAX_CASES = 20
POLICIES = ("skip", "overwrite", "fill", "copy")
DEFAULT_POLICY = "skip"
SIMILAR_MIN = 0.9  # best_match score above which the preview warns about a likely duplicate

TEXT_FIELDS = ["trope_name", "category", "narrative_role", "buyer_search_intent", "description",
               "why_it_pulls", "action_vector", "blurb_hook_example"]
LIST_FIELDS = ["aliases", "recommended_pairings", "kdp_keywords", "title_signals"]
KNOWN_FIELDS = set(TEXT_FIELDS + LIST_FIELDS + ["case_studies", "frequency_score", "kdp_safe", "slug", "schema",
                                                 "type", "trope_type", "genres", "audience"])
DROPPED_FIELDS = {"example_asins", "source", "works_in_scans", "id", "updated_at"}


class ImportLimitError(ValueError):
    pass


# ----------------- PARSING & VALIDATION -----------------
def _parse_files(files: list) -> list:
    """Turns [{filename, content}] into a flat list of raw entries (one per trope)."""
    entries = []
    for fi, f in enumerate(files or []):
        name = str(f.get("filename") or f"file-{fi + 1}.json")
        content = f.get("content")
        base = {"file": name, "file_index": fi}
        if not isinstance(content, str):
            entries.append({**base, "index": 0, "raw": None, "error": "File content missing."})
            continue
        if len(content.encode("utf-8")) > MAX_FILE_BYTES:
            entries.append({**base, "index": 0, "raw": None, "error": f"File larger than {MAX_FILE_BYTES // 1024} KB."})
            continue
        try:
            data = json.loads(content)
        except json.JSONDecodeError as e:
            entries.append({**base, "index": 0, "raw": None, "error": f"Invalid JSON (line {e.lineno}, column {e.colno})."})
            continue
        items = data.get("tropes") if isinstance(data, dict) and isinstance(data.get("tropes"), list) else data
        items = items if isinstance(items, list) else [items]
        if not items:
            entries.append({**base, "index": 0, "raw": None, "error": "File contains no tropes."})
        for i, item in enumerate(items):
            entries.append({**base, "index": i, "raw": item,
                            "error": None if isinstance(item, dict) else "Entry is not a JSON object."})
    if len(entries) > MAX_TROPES:
        raise ImportLimitError(f"{len(entries)} tropes in this batch. The maximum is {MAX_TROPES} per import.")
    return entries


def _validate(raw: dict, categories: set, names: set) -> tuple:
    """Returns (clean_data, errors, warnings)."""
    errors, warnings = [], []
    data = {}
    for k in raw:
        if str(k).startswith("_"):
            continue  # documentation fields (e.g. _allowed_values in the template)
        if k in DROPPED_FIELDS:
            warnings.append(f"Field '{k}' is not importable and was ignored.")
        elif k not in KNOWN_FIELDS:
            warnings.append(f"Unknown field '{k}' ignored.")
    if raw.get("schema") and raw.get("schema") != SCHEMA_ID:
        warnings.append(f"Schema '{raw.get('schema')}' differs from '{SCHEMA_ID}'; importing known fields only.")
    for k in TEXT_FIELDS:
        v = raw.get(k)
        if v is None:
            continue
        if not isinstance(v, (str, int, float)):
            errors.append(f"'{k}' must be text.")
            continue
        data[k] = str(v).strip()
    name = data.get("trope_name", "")
    if not (3 <= len(name) <= 120):
        errors.append("'trope_name' is required (3–120 characters).")
    if len(data.get("description", "")) < 20:
        errors.append("'description' is required (at least 20 characters).")
    for k in LIST_FIELDS:
        if k in raw:
            if not isinstance(raw[k], (list, str)):
                errors.append(f"'{k}' must be a list or comma-separated text.")
                continue
            vals = _clean_list(raw[k])
            if len(vals) > MAX_LIST_ITEMS:
                warnings.append(f"'{k}' truncated to {MAX_LIST_ITEMS} entries.")
            data[k] = vals[:MAX_LIST_ITEMS]
    if "case_studies" in raw:
        if not isinstance(raw["case_studies"], list):
            errors.append("'case_studies' must be a list of {work, creator, detail}.")
        else:
            cases = _clean_cases(raw["case_studies"])
            if len(cases) < len(raw["case_studies"]):
                warnings.append("Case studies without a 'work' were skipped.")
            data["case_studies"] = cases[:MAX_CASES]
    if "frequency_score" in raw:
        try:
            data["frequency_score"] = max(0, min(100, int(raw["frequency_score"])))
        except (TypeError, ValueError):
            errors.append("'frequency_score' must be a number from 0 to 100.")
    if "kdp_safe" in raw:
        data["kdp_safe"] = bool(raw["kdp_safe"])
    # Facets: explicit values are validated; missing ones are derived (and reported).
    d_type, d_genres, d_aud = derive_facets(data.get("category"), data.get("narrative_role"), name, raw.get("kdp_safe", True))
    raw_type = raw.get("type") or raw.get("trope_type")
    if raw_type:
        if normalize_type(raw_type):
            data["trope_type"] = normalize_type(raw_type)
        else:
            warnings.append(f"Unknown type '{raw_type}'; using '{d_type}'.")
            data["trope_type"] = d_type
    else:
        data["trope_type"] = d_type
        warnings.append(f"Type derived: {d_type}.")
    if "genres" in raw:
        vals = raw["genres"] if isinstance(raw["genres"], list) else _clean_list(raw["genres"])
        known = [normalize_genre(g) for g in vals]
        unknown = [g for g, k in zip(vals, known) if not k]
        if unknown:
            warnings.append(f"Unknown genres ignored: {', '.join(map(str, unknown[:5]))}.")
        data["genres"] = list(dict.fromkeys(k for k in known if k))
    else:
        data["genres"] = d_genres
        warnings.append(f"Genres derived: {', '.join(d_genres) or 'Cross-genre'}.")
    if raw.get("audience"):
        a = normalize_audience(raw["audience"])
        if not a:
            warnings.append(f"Unknown audience '{raw['audience']}'; using '{d_aud}'.")
        data["audience"] = a or d_aud
    else:
        data["audience"] = d_aud
        warnings.append(f"Audience derived: {d_aud}.")
    unknown_pairs = [p for p in data.get("recommended_pairings", []) if p.lower() not in names]
    if unknown_pairs:
        warnings.append(f"Pairings not in the dictionary: {', '.join(unknown_pairs[:5])}.")
    return data, errors, warnings


def _analyze(files: list) -> list:
    entries = _parse_files(files)
    all_tropes = get_all_tropes_knowledge()
    existing = {t["slug"]: t for t in all_tropes}
    categories = {t["category"] for t in all_tropes if t.get("source") not in ("discovered", "dismissed")}
    names = {t["trope_name"].lower() for t in all_tropes}
    active = [t for t in all_tropes if t.get("source") != "dismissed"]
    seen, rows = {}, []
    for n, e in enumerate(entries):
        row = {"row_id": n, "file": e["file"], "index": e["index"], "errors": [], "warnings": [], "data": None,
               "slug": None, "trope_name": None, "status": "invalid", "existing_source": None}
        if e["error"]:
            row["errors"].append(e["error"])
            rows.append(row)
            continue
        data, errors, warnings = _validate(e["raw"], categories, names)
        row.update(errors=errors, warnings=warnings, data=data, trope_name=data.get("trope_name"))
        if errors:
            rows.append(row)
            continue
        slug = slugify(e["raw"].get("slug") or data["trope_name"])
        if not slug:
            row["errors"].append("Could not derive a slug from the name.")
            rows.append(row)
            continue
        row["slug"] = slug
        if slug in seen:
            row["status"] = "duplicate"
            row["warnings"].append(f"Same slug as {seen[slug]}; only the first one is used.")
        elif slug in existing:
            row["status"] = "existing"
            row["existing_source"] = existing[slug].get("source") or "seed"
            seen[slug] = f"{e['file']} #{e['index'] + 1}"
        else:
            row["status"] = "new"
            seen[slug] = f"{e['file']} #{e['index'] + 1}"
            score, similar = best_match(data["trope_name"], active)
            if similar and score >= SIMILAR_MIN:
                row["warnings"].append(f"Similar to existing trope: {similar['trope_name']}.")
        rows.append(row)
    return rows


def _counts(rows: list) -> dict:
    out = {"total": len(rows), "new": 0, "existing": 0, "duplicate": 0, "invalid": 0}
    for r in rows:
        out[r["status"]] += 1
    return out


def preview_import(files: list) -> dict:
    rows = _analyze(files)
    public = [{k: v for k, v in r.items() if k != "data"} for r in rows]
    return {"rows": public, "counts": _counts(rows), "max_tropes": MAX_TROPES, "default_policy": DEFAULT_POLICY}


# ----------------- COMMIT -----------------
def _fill_gaps(existing: dict, data: dict) -> dict:
    """Keeps existing non-empty text, merges lists without duplicates."""
    merged = {}
    for k in TEXT_FIELDS:
        merged[k] = existing.get(k) or data.get(k) or ""
    for k in LIST_FIELDS:
        merged[k] = list(dict.fromkeys((existing.get(k) or []) + (data.get(k) or [])))
    works = {(c.get("work") or "").lower() for c in existing.get("case_studies") or []}
    merged["case_studies"] = (existing.get("case_studies") or []) + \
        [c for c in data.get("case_studies") or [] if c["work"].lower() not in works]
    merged["frequency_score"] = existing.get("frequency_score") or data.get("frequency_score") or 70
    merged["kdp_safe"] = existing.get("kdp_safe", 1)
    merged["trope_type"] = existing.get("trope_type") or data.get("trope_type")
    merged["genres"] = list(dict.fromkeys((existing.get("genres") or []) + (data.get("genres") or [])))
    merged["audience"] = existing.get("audience") or data.get("audience")
    return merged


def _full_replace(data: dict) -> dict:
    """Overwrite: every field comes from the file; missing fields become empty."""
    full = {k: data.get(k, "") for k in TEXT_FIELDS}
    full.update({k: data.get(k, []) for k in LIST_FIELDS})
    full["case_studies"] = data.get("case_studies", [])
    full["frequency_score"] = data.get("frequency_score", 70)
    full["kdp_safe"] = data.get("kdp_safe", True)
    for k in ("trope_type", "genres", "audience"):
        if k in data:
            full[k] = data[k]
    return full


def _free_copy_slug(conn, slug: str) -> str:
    n = 2
    while conn.execute("SELECT 1 FROM tropes_knowledge WHERE slug = ?", (f"{slug}-{n}",)).fetchone():
        n += 1
    return f"{slug}-{n}"


def commit_import(files: list, policy: str = DEFAULT_POLICY, overrides: dict = None) -> dict:
    policy = policy if policy in POLICIES else DEFAULT_POLICY
    overrides = {str(k): v for k, v in (overrides or {}).items() if v in POLICIES}
    rows = _analyze(files)
    # Snapshot existing tropes before opening the write transaction (needed for "fill gaps").
    current_by_slug = {r["slug"]: get_trope_knowledge(r["slug"]) for r in rows if r["status"] == "existing"}
    results = []
    conn = get_tropes_connection()
    try:
        conn.execute("BEGIN")
        for r in rows:
            res = {"row_id": r["row_id"], "file": r["file"], "index": r["index"], "trope_name": r["trope_name"],
                   "slug": r["slug"], "errors": r["errors"], "warnings": r["warnings"]}
            if r["status"] in ("invalid", "duplicate"):
                res["result"] = "invalid" if r["status"] == "invalid" else "skipped"
                results.append(res)
                continue
            if r["status"] == "new":
                write_trope_row(conn, r["slug"], build_trope_row(_full_replace(r["data"])), exists=False)
                res["result"] = "imported"
            else:
                action = overrides.get(str(r["row_id"]), policy)
                current = current_by_slug.get(r["slug"]) or {}
                if action == "skip":
                    res["result"] = "skipped"
                elif action == "overwrite":
                    write_trope_row(conn, r["slug"], build_trope_row(_full_replace(r["data"])), exists=True)
                    res["result"] = "updated"
                elif action == "fill":
                    write_trope_row(conn, r["slug"], build_trope_row(_fill_gaps(current, r["data"])), exists=True)
                    res["result"] = "updated"
                else:  # copy
                    new_slug = _free_copy_slug(conn, r["slug"])
                    data = dict(_full_replace(r["data"]), trope_name=f"{r['data']['trope_name']} (copy)")
                    write_trope_row(conn, new_slug, build_trope_row(data), exists=False)
                    res.update(result="imported", slug=new_slug)
            results.append(res)
        # Close matching open requests from the "Requested" tab.
        saved = [r for r in rows if r["status"] in ("new", "existing") and r["data"]]
        terms = {normalize_term(r["data"]["trope_name"]) for r in saved}
        for r in saved:
            terms.update(normalize_term(a) for a in r["data"].get("aliases", []))
        for t in terms:
            conn.execute("UPDATE trope_search_misses SET status = 'created' WHERE term_norm = ? AND status = 'open'", (t,))
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    summary = {k: sum(1 for r in results if r["result"] == k) for k in ("imported", "updated", "skipped", "invalid")}
    return {"results": results, "summary": summary,
            "imported_slugs": [r["slug"] for r in results if r["result"] in ("imported", "updated")]}


# ----------------- EXPORT / TEMPLATE -----------------
def export_trope(slug: str):
    t = get_trope_knowledge(slug)
    if not t:
        return None
    out = {"schema": SCHEMA_ID, "slug": t["slug"]}
    for k in TEXT_FIELDS:
        out[k] = t.get(k) or ""
    out["frequency_score"] = t.get("frequency_score") or 70
    out["kdp_safe"] = bool(t.get("kdp_safe", 1))
    for k in LIST_FIELDS:
        out[k] = t.get(k) or []
    out["case_studies"] = t.get("case_studies") or []
    out["type"] = t.get("trope_type") or ""
    out["genres"] = t.get("genres") or []
    out["audience"] = t.get("audience") or ""
    return out


def import_template() -> dict:
    return {
        "schema": SCHEMA_ID,
        "trope_name": "Hidden Bloodline Inheritance",
        "type": "Character",
        "genres": ["Adventure & Fantasy", "Action & Shonen"],
        "audience": "Teen",
        "_allowed_values": {"type": TYPES, "genres": GENRES, "audience": AUDIENCES,
                            "note": "Fields starting with _ are ignored on import."},
        "category": "Optional legacy label",
        "narrative_role": "Character Arc",
        "buyer_search_intent": "Destiny & Significance",
        "frequency_score": 75,
        "kdp_safe": True,
        "description": "REQUIRED (min. 20 characters). What the trope is and how it works in a story.",
        "why_it_pulls": "Why readers are drawn to it.",
        "action_vector": "How a creator can use it in their own comic.",
        "blurb_hook_example": "One-sentence back-cover hook using this trope.",
        "aliases": ["alternative name", "search term"],
        "case_studies": [{"work": "Title of a published work", "creator": "Writer / Artist", "detail": "Why it's a good example."}],
        "recommended_pairings": ["Prophecy & Destined Hero"],
        "kdp_keywords": ["example kdp keyword phrase"],
        "title_signals": ["words that identify example titles in your scans"],
        "slug": "optional-generated-from-name-if-missing"
    }
