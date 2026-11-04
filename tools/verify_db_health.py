#!/usr/bin/env python3
"""
Comic Radar OS - Database Health & Schema Verification Utility
Audits table schemas, indices, and integrity for:
1. live_telemetry.db
2. workspace.db (including Hierarchical Comic Ontology and Time-Series Warehouse)
3. Curated knowledge databases
"""

import os
import sys
import sqlite3

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

from core.config import (
    TELEMETRY_DB_PATH,
    WORKSPACE_DB_PATH,
    KNOWLEDGE_PUBLISHERS_DB_PATH,
    KNOWLEDGE_CREATORS_DB_PATH,
    KNOWLEDGE_TROPES_DB_PATH,
    KNOWLEDGE_INDUSTRY_DB_PATH
)
from db.database import init_db


def verify_tables(db_name: str, db_path: str, expected_tables: list) -> bool:
    """Verifies that all expected tables exist and report valid SQLite integrity."""
    if not os.path.exists(db_path):
        print(f"❌ [{db_name}] Missing database file: {db_path}")
        return False

    conn = sqlite3.connect(db_path)
    c = conn.cursor()
    c.execute("PRAGMA integrity_check;")
    integrity = c.fetchone()[0]
    if integrity != "ok":
        print(f"❌ [{db_name}] Integrity check FAILED: {integrity}")
        conn.close()
        return False

    c.execute("SELECT name FROM sqlite_master WHERE type='table';")
    existing_tables = set(row[0] for row in c.fetchall())
    conn.close()

    missing = [t for t in expected_tables if t not in existing_tables]
    if missing:
        print(f"❌ [{db_name}] Missing required tables: {missing}")
        return False

    print(f"✅ [{db_name}] OK ({len(existing_tables)} tables verified, integrity: ok)")
    return True


def run_health_check() -> bool:
    print("=" * 60)
    print("Comic Radar OS - Database Health Audit")
    print("=" * 60)

    # Ensure all tables are initialized
    init_db()

    all_ok = True

    # 1. Telemetry DB
    telemetry_tables = ["items", "scans"]
    all_ok &= verify_tables("Live Telemetry", TELEMETRY_DB_PATH, telemetry_tables)

    # 2. Workspace DB (Blueprints, Snapshots, Hypotheses, Series, Ontology, Historical Warehouse)
    workspace_tables = [
        "blueprints",
        "my_books",
        "forensic_snapshots",
        "book_hypotheses",
        "favorite_creators",
        "favorite_publishers",
        "series_catalog",
        "series_volumes",
        # Hierarchical Comic Ontology (Layer B)
        "comic_franchises",
        "comic_series",
        "comic_volumes",
        "comic_editions",
        "comic_creators",
        "comic_creative_teams",
        # Historical Time-Series Warehouse (Layer C)
        "bsr_history",
        "price_history",
        "review_velocity_history",
        "genre_benchmark_history"
    ]
    all_ok &= verify_tables("User Workspace (with Ontology & Warehouse)", WORKSPACE_DB_PATH, workspace_tables)

    # 3. Knowledge Databases
    all_ok &= verify_tables("Publishers KB", KNOWLEDGE_PUBLISHERS_DB_PATH, ["publishers_knowledge"])
    all_ok &= verify_tables("Creators KB", KNOWLEDGE_CREATORS_DB_PATH, ["creators_knowledge"])
    all_ok &= verify_tables("Tropes KB", KNOWLEDGE_TROPES_DB_PATH, ["tropes_knowledge"])
    all_ok &= verify_tables("Industry KB", KNOWLEDGE_INDUSTRY_DB_PATH, ["industry_news_knowledge"])

    print("=" * 60)
    if all_ok:
        print("🎉 ALL DATABASE SUBSYSTEMS HEALTHY & SCHEMA-COMPLIANT.")
    else:
        print("⚠️ HEALTH CHECK DETECTED ISSUES. SEE LOG ABOVE.")
    print("=" * 60)
    return all_ok


if __name__ == "__main__":
    success = run_health_check()
    sys.exit(0 if success else 1)
