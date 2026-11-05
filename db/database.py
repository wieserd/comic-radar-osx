"""
Comic Radar OS - Database Subsystem Unified Facade (database.py)
Provides backward compatibility and unified access across the 3-tier database architecture:
1. Live Scrape Telemetry (data/live_telemetry.db) via db_telemetry.py
2. Permanent User Workspace (data/workspace.db) via db_workspace.py
3. Curated Institutional Knowledge (data/knowledge.db) via db_knowledge.py

Auto-migrates data from legacy bestsellers.db on boot without data loss.
"""
import os
import sqlite3
import logging
from core.config import (
    DB_PATH,
    DATA_DIR,
    TELEMETRY_DB_PATH,
    WORKSPACE_DB_PATH,
    KNOWLEDGE_DB_PATH,
    LEGACY_DB_PATH
)

# Re-export telemetry engine functions
from db.db_telemetry import (
    get_telemetry_connection,
    init_telemetry_db,
    save_scan,
    get_latest_scan_items,
    get_previous_scan_items,
    get_all_scans,
    get_item_by_asin,
    find_creator_items
)

# Re-export workspace engine functions
from db.db_workspace import (
    get_workspace_connection,
    init_workspace_db,
    archive_blueprints,
    get_archived_blueprints,
    toggle_blueprint_favorite,
    add_or_update_my_book,
    get_my_books,
    get_my_book_by_asin,
    delete_my_book,
    update_my_book_notes,
    save_forensic_snapshot,
    get_forensic_snapshots,
    get_snapshots_counts,
    toggle_snapshot_cold_storage,
    get_forensic_snapshot_by_id,
    toggle_snapshot_model,
    delete_forensic_snapshot,
    update_snapshot_notes,
    get_forensic_snapshots_for_export,
    import_forensic_snapshots,
    save_book_hypothesis,
    get_book_hypotheses,
    get_models_preview,
    get_book_hypothesis_by_id,
    update_book_hypothesis,
    delete_book_hypothesis,
    get_favorite_creators,
    is_creator_favorite,
    toggle_favorite_creator,
    get_favorite_publishers,
    is_publisher_favorite,
    toggle_favorite_publisher,
    normalize_series_slug,
    upsert_series_catalog,
    upsert_series_volume,
    get_series_with_volumes,
    get_series_for_asin,
    list_all_tracked_series
)

# Re-export hierarchical comic ontology functions (Layer B)
from db.db_comic_ontology import (
    init_comic_ontology_tables,
    create_or_get_franchise,
    list_franchises,
    create_or_get_series,
    get_series_by_id,
    add_or_update_volume,
    list_volumes_for_series,
    add_or_update_edition,
    list_editions_for_volume,
    link_creator_to_series,
    get_creative_team_for_series,
    get_series_hierarchy,
    resolve_comic_identity
)

# Re-export historical time-series warehouse functions (Layer C)
from db.db_historical_warehouse import (
    init_historical_warehouse_tables,
    record_bsr_snapshot,
    record_price_snapshot,
    record_review_snapshot,
    record_genre_benchmark,
    get_bsr_history,
    get_price_history,
    get_review_history,
    calculate_asin_trajectory_summary
)

# Re-export curated knowledge base functions (4-tier architecture)
from db.db_knowledge import (
    get_knowledge_connection,
    get_publishers_connection,
    get_creators_connection,
    get_tropes_connection,
    get_industry_connection,
    init_knowledge_db,
    seed_knowledge_base,
    get_publisher_knowledge,
    get_creator_knowledge,
    get_trope_knowledge,
    get_all_tropes_knowledge
)

from db.db_screentones import (
    init_screentones_tables,
    get_assets_connection
)

logger = logging.getLogger("comic_radar.database")

def get_connection():
    """
    Backwards-compatible primary connection getter.
    Defaults to telemetry connection for queries against transient crawl items.
    """
    return get_telemetry_connection()

def migrate_legacy_database():
    """
    Automatically migrates legacy bestsellers.db records to the new separated databases:
    - scans & items -> data/live_telemetry.db
    - blueprints, my_books, forensic_snapshots, hypotheses, favorites -> data/workspace.db
    """
    if not os.path.exists(LEGACY_DB_PATH):
        return

    try:
        leg_conn = sqlite3.connect(LEGACY_DB_PATH)
        leg_conn.row_factory = sqlite3.Row
        leg_cur = leg_conn.cursor()

        # Check existing tables in legacy DB
        leg_cur.execute("SELECT name FROM sqlite_master WHERE type='table'")
        tables = [r[0] for r in leg_cur.fetchall()]

        # 1. Telemetry migration (scans & items)
        if "scans" in tables:
            tel_conn = get_telemetry_connection()
            tel_cur = tel_conn.cursor()
            tel_cur.execute("SELECT COUNT(*) FROM scans")
            if tel_cur.fetchone()[0] == 0:
                leg_cur.execute("SELECT id, category_key, category_name, scanned_at, item_count FROM scans")
                scans = leg_cur.fetchall()
                for s in scans:
                    tel_cur.execute(
                        "INSERT OR IGNORE INTO scans (id, category_key, category_name, scanned_at, item_count) VALUES (?, ?, ?, ?, ?)",
                        (s["id"], s["category_key"], s["category_name"], s["scanned_at"], s["item_count"])
                    )

                if "items" in tables:
                    leg_cur.execute("SELECT id, scan_id, category_key, rank, title, author, format, price, rating, reviews_count, image_url, url, asin, scanned_at FROM items")
                    items = leg_cur.fetchall()
                    for it in items:
                        tel_cur.execute("""
                        INSERT OR IGNORE INTO items (
                            id, scan_id, category_key, rank, title, author, format,
                            price, rating, reviews_count, image_url, url, asin, scanned_at
                        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """, (
                            it["id"], it["scan_id"], it["category_key"], it["rank"], it["title"],
                            it["author"], it["format"], it["price"], it["rating"], it["reviews_count"],
                            it["image_url"], it["url"], it["asin"], it["scanned_at"]
                        ))
                tel_conn.commit()
                tel_conn.close()

        # 2. Workspace migration (blueprints, my_books, snapshots, etc.)
        ws_conn = get_workspace_connection()
        ws_cur = ws_conn.cursor()

        if "blueprints" in tables:
            leg_cur.execute("SELECT category_key, title, badge, premise, format, price, est_royalty, target_velocity, strategy, is_favorite, created_at, last_seen_at FROM blueprints")
            for bp in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO blueprints (
                    category_key, title, badge, premise, format, price,
                    est_royalty, target_velocity, strategy, is_favorite, created_at, last_seen_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    bp["category_key"], bp["title"], bp["badge"], bp["premise"], bp["format"],
                    bp["price"], bp["est_royalty"], bp["target_velocity"], bp["strategy"],
                    bp["is_favorite"], bp["created_at"], bp["last_seen_at"]
                ))

        if "my_books" in tables:
            leg_cur.execute("SELECT asin, title, author, format, price, rating, reviews_count, image_url, url, bsr_rank, category_key, notes, created_at, updated_at FROM my_books")
            for bk in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO my_books (
                    asin, title, author, format, price, rating, reviews_count,
                    image_url, url, bsr_rank, category_key, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    bk["asin"], bk["title"], bk["author"], bk["format"], bk["price"],
                    bk["rating"], bk["reviews_count"], bk["image_url"], bk["url"],
                    bk["bsr_rank"], bk["category_key"], bk["notes"], bk["created_at"], bk["updated_at"]
                ))

        if "forensic_snapshots" in tables:
            leg_cur.execute("SELECT asin, title, author, format, price, bsr_rank, rating, reviews_count, image_url, url, full_report_json, notes, snapshot_at, is_model, is_cold_storage FROM forensic_snapshots")
            for sn in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO forensic_snapshots (
                    asin, title, author, format, price, bsr_rank, rating,
                    reviews_count, image_url, url, full_report_json, notes,
                    snapshot_at, is_model, is_cold_storage
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    sn["asin"], sn["title"], sn["author"], sn["format"], sn["price"],
                    sn["bsr_rank"], sn["rating"], sn["reviews_count"], sn["image_url"],
                    sn["url"], sn["full_report_json"], sn["notes"], sn["snapshot_at"],
                    sn["is_model"], sn["is_cold_storage"]
                ))

        if "book_hypotheses" in tables:
            leg_cur.execute("SELECT my_book_asin, title, linked_snapshot_ids, attributions, unique_twist, hypothesis_text, status, retrospective_notes, created_at, updated_at FROM book_hypotheses")
            for bh in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO book_hypotheses (
                    my_book_asin, title, linked_snapshot_ids, attributions,
                    unique_twist, hypothesis_text, status, retrospective_notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """, (
                    bh["my_book_asin"], bh["title"], bh["linked_snapshot_ids"], bh["attributions"],
                    bh["unique_twist"], bh["hypothesis_text"], bh["status"],
                    bh["retrospective_notes"], bh["created_at"], bh["updated_at"]
                ))

        if "favorite_creators" in tables:
            leg_cur.execute("SELECT name, primary_role, publisher, created_at FROM favorite_creators")
            for fc in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO favorite_creators (
                    name, primary_role, publisher, created_at
                ) VALUES (?, ?, ?, ?)
                """, (
                    fc["name"], fc["primary_role"], fc["publisher"], fc["created_at"]
                ))

        if "favorite_publishers" in tables:
            leg_cur.execute("SELECT name, category, tier, created_at FROM favorite_publishers")
            for fp in leg_cur.fetchall():
                ws_cur.execute("""
                INSERT OR IGNORE INTO favorite_publishers (
                    name, category, tier, created_at
                ) VALUES (?, ?, ?, ?)
                """, (
                    fp["name"], fp["category"], fp["tier"], fp["created_at"]
                ))

        ws_conn.commit()
        ws_conn.close()
        leg_conn.close()
        logger.info("Auto-migration from legacy bestsellers.db completed successfully.")
    except Exception as e:
        logger.warning(f"Legacy database auto-migration skipped or encountered error: {e}")

def init_db():
    """
    Initialisiert alle Teilsystem-Datenbanken (Telemetry, Workspace, Knowledge, Assets) und führt ggf. die Datenmigration durch.
    """
    os.makedirs(DATA_DIR, exist_ok=True)
    init_telemetry_db()
    init_workspace_db()
    init_knowledge_db()
    init_screentones_tables()
    seed_knowledge_base()
    migrate_legacy_database()

if __name__ == "__main__":
    init_db()
    print("Database initialization and migration finished.")
