#!/usr/bin/env python3
import os
import shutil
import glob
from datetime import datetime

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKUP_DIR = os.path.join(BASE_DIR, ".backups")
MAX_BACKUPS = 4

def backup_file(file_path: str):
    """Creates a timestamped backup of file_path and keeps at most MAX_BACKUPS."""
    abs_path = os.path.abspath(file_path) if os.path.isabs(file_path) else os.path.join(BASE_DIR, file_path)
    if not os.path.exists(abs_path):
        return None
    
    os.makedirs(BACKUP_DIR, exist_ok=True)
    filename = os.path.basename(abs_path)
    ts = datetime.now().strftime("%Y%m%d_%H%M%S")
    backup_filename = f"{filename}.{ts}.bak"
    backup_path = os.path.join(BACKUP_DIR, backup_filename)

    shutil.copy2(abs_path, backup_path)
    print(f"[Backup] Saved: {backup_filename}")

    # Prune older backups beyond MAX_BACKUPS
    pattern = os.path.join(BACKUP_DIR, f"{filename}.*.bak")
    existing = sorted(glob.glob(pattern))
    if len(existing) > MAX_BACKUPS:
        for old in existing[:-MAX_BACKUPS]:
            try:
                os.remove(old)
                print(f"[Backup] Pruned old backup: {os.path.basename(old)}")
            except OSError:
                pass

    return backup_path

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        files = sys.argv[1:]
    else:
        patterns = [
            "templates/*.html",
            "templates/components/*.html",
            "templates/views/*.html",
            "server.py",
            "app.py",
            "server/*.py",
            "server/routes/*.py",
            "core/*.py",
            "engines/*.py",
            "tropes/*.py",
            "db/*.py",
            "seeds/*.py",
            "scrapers/*.py",
            "tools/*.py",
            "static/js/*.js",
            "static/js/modules/*.js",
            "static/js/sections/**/*.js",
            "static/css/*.css"
        ]
        files = []
        for p in patterns:
            for match in glob.glob(os.path.join(BASE_DIR, p), recursive=True):
                if not match.endswith("backup.py") and ".backups" not in match and ".pytest" not in match:
                    files.append(match)

    for f in files:
        backup_file(f)
