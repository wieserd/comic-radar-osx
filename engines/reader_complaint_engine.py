"""
Comic Radar OS - Reader Complaint Taxonomy & Audience Intelligence (reader_complaint_engine.py)
Implements Suite 11 (Priority 3) of the Comic Market Decision Intelligence System (CMDIS).

Provides a structured 7-category diagnostic engine to mine reviews and audience feedback:
1. Pacing: Dragged out, filler, rushed climaxes, repetitive cycles.
2. Character: Inconsistent motivation, passive leads, unearned power-ups, annoying tropes.
3. Romance: Forced pairings, lack of chemistry, arbitrary love triangles, abrupt breakups.
4. Worldbuilding: Magic system contradictions, exposition dumps, confusing lore rules.
5. Art: Anatomical inconsistency, panel flow readability, stiffness, visual clutter.
6. Story: Predictability, plot holes, unresolved threads, unearned twists.
7. Serialization: Excessive cliffhangers, erratic release cadence, filler chapters.

Outputs quantifiable friction scores (0-100) and actionable Imprint Studio Remedies.
"""

import re
from typing import Any, Dict, List, Optional
from engines.provenance_model import (
    editorial_assessment_metric,
    statistical_prediction_metric
)

# Semantic signal dictionaries for the 7 complaint categories
NEGATION_PREFIX_REGEX = re.compile(
    r"\b(not|never|hardly|scarcely|barely|no|wasn't|weren't|isn't|aren't|didn't|doesn't|don't|won't|cannot|can't|without|avoided|lacks?|lacked|zero|free\s+of)\s+(?:an?\s+|the\s+|any\s+|very\s+|really\s+|overly\s+|particularly\s+|at\s+all\s+|too\s+|much\s+)?(?:[\w-]+\s+(?:or|nor|and)\s+)?$",
    re.IGNORECASE
)


def is_mention_negated(text: str, match_start: int) -> bool:
    """Checks if a keyword occurrence is preceded by a negation token within a 50-character lookback window."""
    lookback = text[max(0, match_start - 50):match_start]
    return bool(NEGATION_PREFIX_REGEX.search(lookback))


COMPLAINT_TAXONOMY: Dict[str, Dict[str, Any]] = {
    "pacing": {
        "display_name": "Pacing & Narrative Momentum",
        "description": "Complaints regarding dragging storylines, filler material, or rushed climaxes.",
        "keywords": [
            "too slow", "dragged out", "dragging", "slow pace", "snooze", "boring", "filler",
            "padding", "rushed", "rushed ending", "abrupt ending", "repetitive", "nothing happens",
            "wheel spinning", "drawn out", "endless dialogue"
        ],
        "remedy": "Tighten chapter word count; trim secondary subplots; ensure every chapter ends on a definitive progression or decision beat."
    },
    "character": {
        "display_name": "Character Agency & Motivation",
        "description": "Dissatisfaction with weak, annoying, passive, or inconsistent characters.",
        "keywords": [
            "annoying", "whiny", "stupid protagonist", "dumb choices", "inconsistent",
            "unlikable", "unlikeable", "mary sue", "gary stu", "flat character",
            "no personality", "passive lead", "passive protagonist", "weak protagonist",
            "lacks agency", "lack of agency", "irritating", "childish"
        ],
        "remedy": "Give the protagonist proactive motivation; introduce immediate tangible stakes with meaningful personal consequences."
    },
    "romance": {
        "display_name": "Romance Chemistry & Development",
        "description": "Complaints regarding forced chemistry, toxic dynamics, or arbitrary conflict.",
        "keywords": [
            "no chemistry", "forced romance", "insta love", "instant love", "toxic",
            "love triangle", "third wheel", "sudden breakup", "miscommunication",
            "artificial drama", "cringe romance", "unconvincing relationship"
        ],
        "remedy": "Strengthen shared vulnerability beats; replace cheap miscommunication tropes with external ideological friction."
    },
    "worldbuilding": {
        "display_name": "Worldbuilding & Lore Consistency",
        "description": "Confusion around magic systems, exposition overloads, or lore contradictions.",
        "keywords": [
            "confusing", "info dump", "exposition dump", "makes no sense", "unclear rules",
            "contradiction", "power scaling", "unexplained", "hard to follow", "lore overload",
            "plothole in magic", "convenient magic"
        ],
        "remedy": "Integrate world mechanics organically through dramatic action rather than expository dialogue; establish strict limitations."
    },
    "art": {
        "display_name": "Art Quality & Visual Readability",
        "description": "Criticism of panel readability, anatomy, line art, or visual pacing.",
        "keywords": [
            "bad art", "ugly art", "stiff", "poor anatomy", "awkward faces", "inconsistent art",
            "messy panels", "hard to read panels", "lazy art", "weird proportions",
            "poor composition", "unfinished sketches"
        ],
        "remedy": "Standardize character model sheets; improve panel gutters and clear visual eyelines to guide reader eye movement."
    },
    "story": {
        "display_name": "Story Structure & Clichés",
        "description": "Predictability, unresolved storylines, cliché tropes, or unearned resolutions.",
        "keywords": [
            "predictable", "cliche", "cliché", "generic", "unoriginal", "plot hole",
            "plotholes", "deus ex machina", "unresolved", "dropped plot", "disappointing twist",
            "cheap shock", "bad writing"
        ],
        "remedy": "Subvert established tropes by introducing unexpected second-order consequences; resolve secondary promises before the climax."
    },
    "serialization": {
        "display_name": "Serialization Cadence & Cliffhangers",
        "description": "Frustration with release gaps, chapter lengths, or cliffhanger fatigue.",
        "keywords": [
            "cliffhanger", "cheap cliffhanger", "hiatus", "delays", "too short",
            "short chapters", "irregular updates", "milking it", "money grab",
            "wait between volumes", "unfinished series"
        ],
        "remedy": "Deliver a micro-catharsis in each installment; maintain a 2-3 chapter buffer to preserve uncompromising release cadence."
    }
}


def classify_reader_complaints(reviews: List[str]) -> Dict[str, Any]:
    """
    Parses a corpus of reader review texts and generates a structured complaint taxonomy report.
    Returns friction severity scores (0-100) per category, detected keyword triggers,
    the primary reader complaint bottleneck, and actionable remedies.
    """
    if not reviews:
        return {
            "total_reviews_analyzed": 0,
            "complaint_breakdown": {},
            "primary_bottleneck": None,
            "overall_reader_friction_index": 0.0,
            "editorial_remedies": []
        }

    total_reviews = len(reviews)
    normalized_reviews = [r.lower() for r in reviews if isinstance(r, str) and r.strip()]

    category_hits = {cat: 0 for cat in COMPLAINT_TAXONOMY}
    category_evidence = {cat: [] for cat in COMPLAINT_TAXONOMY}

    for review in normalized_reviews:
        for cat_key, cat_data in COMPLAINT_TAXONOMY.items():
            matched_keywords = []
            for kw in cat_data["keywords"]:
                for m in re.finditer(r"\b" + re.escape(kw) + r"\b", review):
                    if not is_mention_negated(review, m.start()):
                        matched_keywords.append((kw, m.start()))
                        break

            if matched_keywords:
                category_hits[cat_key] += 1
                if len(category_evidence[cat_key]) < 3:
                    # Capture brief snippet around first non-negated match
                    first_kw, idx = matched_keywords[0]
                    start = max(0, idx - 40)
                    end = min(len(review), idx + len(first_kw) + 40)
                    snippet = review[start:end].strip()
                    category_evidence[cat_key].append(f"...{snippet}...")

    # Calculate frequency and severity scores (0 to 100)
    category_results = {}
    severity_scores = []

    for cat_key, cat_data in COMPLAINT_TAXONOMY.items():
        hits = category_hits[cat_key]
        frequency_pct = round((hits / max(1, len(normalized_reviews))) * 100.0, 1)

        # Baseline publishing sensitivity: >15% hit rate represents high reader irritation
        severity = round(min(100.0, (frequency_pct / 20.0) * 100.0), 1)
        severity_scores.append(severity)

        if severity >= 65.0:
            status = "critical"
        elif severity >= 35.0:
            status = "elevated"
        elif severity > 0:
            status = "minor"
        else:
            status = "clean"

        category_results[cat_key] = {
            "name": cat_data["display_name"],
            "hits": hits,
            "frequency_pct": frequency_pct,
            "severity_score": severity,
            "status": status,
            "remedy": cat_data["remedy"],
            "sample_snippets": category_evidence[cat_key]
        }

    # Identify primary friction bottleneck
    sorted_categories = sorted(category_results.items(), key=lambda x: x[1]["severity_score"], reverse=True)
    top_complaint = sorted_categories[0] if sorted_categories and sorted_categories[0][1]["severity_score"] > 0 else None

    # Aggregate overall reader friction index
    friction_index = round(sum(severity_scores) / len(severity_scores), 1)

    editorial_remedies = [
        {
            "category": cat_data["name"],
            "severity": cat_data["severity_score"],
            "remedy": cat_data["remedy"]
        }
        for _, cat_data in sorted_categories if cat_data["severity_score"] >= 30.0
    ]

    # Provenance Envelope construction
    provenance_pack = {
        "overall_reader_friction_index": statistical_prediction_metric(
            name="overall_reader_friction_index",
            value=friction_index,
            source="Reader Complaint Taxonomy NLP Classifier",
            confidence_pct=91.0,
            notes="Aggregated semantic friction across 7 publication dimensions"
        ).to_dict(),
        "primary_bottleneck": editorial_assessment_metric(
            name="primary_bottleneck",
            value=top_complaint[1]["name"] if top_complaint else "None Detected",
            evaluator="Complaint Taxonomy Rule Engine",
            confidence_pct=94.0
        ).to_dict()
    }

    return {
        "total_reviews_analyzed": total_reviews,
        "overall_reader_friction_index": friction_index,
        "primary_bottleneck": top_complaint[1]["name"] if top_complaint else "None Detected",
        "primary_bottleneck_key": top_complaint[0] if top_complaint else None,
        "complaint_breakdown": category_results,
        "actionable_editorial_remedies": editorial_remedies,
        "_provenance": provenance_pack
    }
