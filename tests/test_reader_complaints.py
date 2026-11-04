"""
Unit tests for Reader Complaint Taxonomy Engine (engines/reader_complaint_engine.py)
"""
import pytest
from engines.reader_complaint_engine import classify_reader_complaints


def test_classify_empty_or_clean_reviews():
    # Empty list
    res_empty = classify_reader_complaints([])
    assert res_empty["total_reviews_analyzed"] == 0
    assert res_empty["overall_reader_friction_index"] == 0.0

    # Clean positive reviews
    clean_reviews = [
        "Absolutely masterclass visual storytelling! Highly recommend to everyone.",
        "Gorgeous artwork and beautiful themes throughout.",
        "Loved the heartfelt ending, truly stunning work."
    ]
    res_clean = classify_reader_complaints(clean_reviews)
    assert res_clean["total_reviews_analyzed"] == 3
    assert res_clean["overall_reader_friction_index"] == 0.0
    assert res_clean["primary_bottleneck"] == "None Detected"


def test_classify_pacing_and_character_friction():
    reviews = [
        "The story is so dragged out and the pacing is too slow in the middle chapters.",
        "Nothing happens for 50 pages, endless filler and boring dialogue.",
        "The protagonist is so annoying and childish, makes dumb choices constantly.",
        "I hated the weak protagonist, complete lack of agency."
    ]
    report = classify_reader_complaints(reviews)
    assert report["total_reviews_analyzed"] == 4
    assert report["overall_reader_friction_index"] > 0.0

    pacing = report["complaint_breakdown"]["pacing"]
    assert pacing["hits"] >= 2
    assert pacing["severity_score"] > 50.0

    char = report["complaint_breakdown"]["character"]
    assert char["hits"] >= 2

    # Remedies must be generated
    assert len(report["actionable_editorial_remedies"]) >= 1
    assert "_provenance" in report
    assert "overall_reader_friction_index" in report["_provenance"]


def test_classify_romance_and_art_friction():
    reviews = [
        "There is zero chemistry between the leads. Such a forced romance and cheap love triangle.",
        "Ugly art and awful anatomy, hands look deformed.",
        "Hard to read panels, stiff action sequences."
    ]
    report = classify_reader_complaints(reviews)
    romance = report["complaint_breakdown"]["romance"]
    art = report["complaint_breakdown"]["art"]

    assert romance["hits"] >= 1
    assert art["hits"] >= 1
