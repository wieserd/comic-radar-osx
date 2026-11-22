"""
Configuration for Amazon Comic Bestseller Radar.
Categories, endpoints, and database paths.
"""
import os
import sys

BASE_DIR = getattr(sys, '_MEIPASS', os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA_DIR = os.path.join(BASE_DIR, "data")
TELEMETRY_DB_PATH = os.path.join(DATA_DIR, "live_telemetry.db")

def _resolve_workspace_db_path() -> str:
    """Returns persistent user data path in ~/Library/Application Support/ when packaged, or local data/ in dev."""
    if getattr(sys, 'frozen', False):
        app_support = os.path.expanduser("~/Library/Application Support/Comic-OS")
        os.makedirs(app_support, exist_ok=True)
        dest = os.path.join(app_support, "workspace.db")
        if not os.path.exists(dest):
            # Check legacy ComicRadarOS location first
            legacy_dest = os.path.expanduser("~/Library/Application Support/ComicRadarOS/workspace.db")
            seed = legacy_dest if os.path.exists(legacy_dest) else os.path.join(DATA_DIR, "workspace.db")
            if os.path.exists(seed):
                try:
                    import shutil
                    shutil.copy2(seed, dest)
                except Exception:
                    pass
        return dest
    return os.path.join(DATA_DIR, "workspace.db")

WORKSPACE_DB_PATH = _resolve_workspace_db_path()

# Split 4-Tier Knowledge Architecture
KNOWLEDGE_PUBLISHERS_DB_PATH = os.path.join(DATA_DIR, "knowledge_publishers.db")
KNOWLEDGE_CREATORS_DB_PATH = os.path.join(DATA_DIR, "knowledge_creators.db")
KNOWLEDGE_TROPES_DB_PATH = os.path.join(DATA_DIR, "knowledge_tropes.db")
KNOWLEDGE_INDUSTRY_DB_PATH = os.path.join(DATA_DIR, "knowledge_industry.db")

# Legacy knowledge pointer
KNOWLEDGE_DB_PATH = os.path.join(DATA_DIR, "knowledge.db")
LEGACY_DB_PATH = os.path.join(BASE_DIR, "bestsellers.db")

# Backwards-compatible primary pointer
DB_PATH = TELEMETRY_DB_PATH

DEFAULT_PARTNER_TAG = ""

CATEGORIES = {
    "comics_main": {
        "name": "Comics & Graphic Novels (Master Category)",
        "url": "https://www.amazon.com/Best-Sellers-Books-Comics-Graphic-Novels/zgbs/books/4366",
        "description": "All print and digital comic bestsellers on Amazon.com"
    },
    "graphic_novels": {
        "name": "Graphic Novels & Trade Paperbacks",
        "url": "https://www.amazon.com/Best-Sellers-Books-Graphic-Novels/zgbs/books/4397",
        "description": "Graphic novels, collected story arcs, and omnibus editions"
    },
    "manga": {
        "name": "Manga (Print Books)",
        "url": "https://www.amazon.com/Best-Sellers-Books-Manga-Comics-Graphic-Novels/zgbs/books/4398",
        "description": "Print Manga bestsellers driving massive volume in the US market"
    },
    "kindle_comics": {
        "name": "Kindle Store: Comics & Graphic Novels",
        "url": "https://www.amazon.com/Best-Sellers-Kindle-Store-Comics-Graphic-Novels-eBooks/zgbs/digital-text/156104011",
        "description": "Pure digital comic and graphic novel sales on Kindle / Comixology"
    },
    "kindle_manga": {
        "name": "Kindle Store: Manga",
        "url": "https://www.amazon.com/Best-Sellers-Kindle-Store-Manga/zgbs/digital-text/156107011",
        "description": "Digital manga readership and breakout indie releases on Kindle"
    },
    "comic_strips": {
        "name": "Comic Strips & Webcomic Collections",
        "url": "https://www.amazon.com/Best-Sellers-Books-Comic-Strips/zgbs/books/4396",
        "description": "Syndicated strips, humor comics, and physical webcomic collections"
    }
}
