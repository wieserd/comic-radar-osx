"""
Comic Radar OS - Database Backup Verification & Recovery Subsystem (backup_restore.py)
Implements Phase 5 Hardening & Production Reliability of CMDIS.

Capabilities:
1. Verify database integrity and backup catalog health (PRAGMA integrity_check).
2. Create snapshot backups of all active SQLite databases with timestamping.
3. Restore a specific database from a verified backup point with automatic safety rollbacks.
"""

import os
import sys
import glob
import shutil
import sqlite3
from datetime import datetime
from typing import Any, Dict, List, Optional

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, BASE_DIR)

from core.config import (
    DATA_DIR,
    TELEMETRY_DB_PATH,
    WORKSPACE_DB_PATH,
    KNOWLEDGE_PUBLISHERS_DB_PATH,
    KNOWLEDGE_CREATORS_DB_PATH,
    KNOWLEDGE_TROPES_DB_PATH,
    KNOWLEDGE_INDUSTRY_DB_PATH
)

BACKUP_DIR = os.path.join(DATA_DIR, "backups")


def ensure_backup_dir() -> str:
    """Ensures the persistent backup directory exists."""
    os.makedirs(BACKUP_DIR, exist_ok=True)
    return BACKUP_DIR


def verify_sqlite_integrity(db_path: str) -> bool:
    """Runs PRAGMA integrity_check on a SQLite file."""
    if not os.path.exists(db_path):
        return False
    try:
        conn = sqlite3.connect(db_path)
        c = conn.cursor()
        c.execute("PRAGMA integrity_check;")
        res = c.fetchone()[0]
        conn.close()
        return res == "ok"
    except Exception:
        return False


def create_database_backup(db_path: str, tag: str = "auto") -> Optional[str]:
    """
    Creates a verified, timestamped backup of the target database file.
    Returns the absolute path to the backup file if successful.
    """
    if not os.path.exists(db_path):
        return None

    # First verify current file is healthy
    if not verify_sqlite_integrity(db_path):
        return None

    ensure_backup_dir()
    db_filename = os.path.basename(db_path)
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_filename = f"{db_filename}.{ts}.{tag}.bak"
    dest_path = os.path.join(BACKUP_DIR, backup_filename)

    shutil.copy2(db_path, dest_path)

    # Verify copied backup integrity
    if not verify_sqlite_integrity(dest_path):
        os.remove(dest_path)
        return None

    return dest_path


def list_backups_for_database(db_filename: str, limit: int = 20) -> List[Dict[str, Any]]:
    """Returns available verified backups for a specific database (defaults to latest 20)."""
    ensure_backup_dir()
    pattern = os.path.join(BACKUP_DIR, f"{db_filename}.*.bak")
    files = sorted(glob.glob(pattern), reverse=True)
    if limit and limit > 0:
        files = files[:limit]

    backups = []
    for f in files:
        stat = os.stat(f)
        is_valid = verify_sqlite_integrity(f)
        backups.append({
            "filename": os.path.basename(f),
            "filepath": f,
            "size_bytes": stat.st_size,
            "created_at": datetime.fromtimestamp(stat.st_mtime).isoformat(),
            "integrity_ok": is_valid
        })
    return backups


def restore_database_from_backup(backup_path: str, target_db_path: str) -> bool:
    """
    Safely restores target_db_path from backup_path.
    Creates a safety backup of target_db_path first before overwriting.
    """
    if not os.path.exists(backup_path):
        return False

    if not verify_sqlite_integrity(backup_path):
        return False

    # Safety backup of current database
    if os.path.exists(target_db_path):
        safety_path = f"{target_db_path}.pre_restore.bak"
        shutil.copy2(target_db_path, safety_path)

    try:
        shutil.copy2(backup_path, target_db_path)
        # Verify restored database
        if verify_sqlite_integrity(target_db_path):
            return True
        else:
            # Rollback
            if os.path.exists(safety_path):
                shutil.copy2(safety_path, target_db_path)
            return False
    except Exception:
        if os.path.exists(safety_path):
            shutil.copy2(safety_path, target_db_path)
        return False


def backup_all_system_databases() -> Dict[str, Any]:
    """Creates timestamped backups of all 6 active databases in Comic Radar OS."""
    dbs = {
        "telemetry": TELEMETRY_DB_PATH,
        "workspace": WORKSPACE_DB_PATH,
        "publishers": KNOWLEDGE_PUBLISHERS_DB_PATH,
        "creators": KNOWLEDGE_CREATORS_DB_PATH,
        "tropes": KNOWLEDGE_TROPES_DB_PATH,
        "industry": KNOWLEDGE_INDUSTRY_DB_PATH
    }

    results = {}
    for name, path in dbs.items():
        if os.path.exists(path):
            backup_file = create_database_backup(path)
            results[name] = {
                "backed_up": backup_file is not None,
                "backup_path": backup_file
            }
        else:
            results[name] = {"backed_up": False, "error": "file_not_found"}

    return results
