"""
Unit tests for Database Backup & Recovery Subsystem (tools/backup_restore.py)
"""
import pytest
import os
import sqlite3
from tools.backup_restore import (
    verify_sqlite_integrity,
    create_database_backup,
    list_backups_for_database,
    restore_database_from_backup,
    backup_all_system_databases
)
from core.config import WORKSPACE_DB_PATH


def test_verify_sqlite_integrity():
    # Existing workspace.db is valid
    assert verify_sqlite_integrity(WORKSPACE_DB_PATH) is True
    # Non-existent file returns False
    assert verify_sqlite_integrity("/tmp/non_existent_db_12345.db") is False


def test_create_and_list_backup():
    backup_path = create_database_backup(WORKSPACE_DB_PATH, tag="test_run")
    assert backup_path is not None
    assert os.path.exists(backup_path)
    assert verify_sqlite_integrity(backup_path) is True

    # Check listing
    filename = os.path.basename(WORKSPACE_DB_PATH)
    backups = list_backups_for_database(filename)
    assert len(backups) >= 1
    assert any(b["filepath"] == backup_path for b in backups)


def test_backup_all_system_databases():
    res = backup_all_system_databases()
    assert "workspace" in res
    assert res["workspace"]["backed_up"] is True
