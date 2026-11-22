"""
Unit and Integration Tests for Concept Slot Machine & AI Super-Prompt Bridge
tests/test_concept_randomizer.py

Verifies:
1. Direct archiving of Slot Machine Randomizer blueprints via /api/blueprints/archive.
2. AI Super-Prompt JSON synthesis and markdown block fence parsing.
3. Batch import of external AI generated concepts.
4. Clean teardown to prevent test pollution in workspace.db.
"""
import json
import sqlite3
import uuid
import pytest
from fastapi.testclient import TestClient

from server import app
from core.config import WORKSPACE_DB_PATH
from db.database import get_archived_blueprints, archive_blueprints


@pytest.fixture
def test_client():
    return TestClient(app)


@pytest.fixture
def test_cleanup():
    test_tag = f"TEST_AI_{uuid.uuid4().hex[:6]}"
    yield test_tag

    # Teardown
    conn = sqlite3.connect(WORKSPACE_DB_PATH)
    c = conn.cursor()
    c.execute("DELETE FROM blueprints WHERE notes LIKE ?", (f"%{test_tag}%",))
    conn.commit()
    conn.close()


def test_slot_machine_concept_archive(test_cleanup):
    """Verifies that concepts synthesized by the Slot Machine save cleanly to Idea Vault."""
    test_tag = test_cleanup

    concept = {
        "title": f"Vesper's Syndicate: Chronicles of Neon [{test_tag}]",
        "badge": "SLOT MACHINE RANDOMIZER",
        "premise": "**Setting:** Cyberpunk Megacity Neon Slums\n**Protagonist:** Rogue Neural Hacker\n**Hook:** 24h Time loop",
        "format": "Manga Tankobon (5\" x 7.5\", 192p B&W)",
        "price": "$12.99",
        "est_royalty": "$4.19 Net Royalty / Copy",
        "target_velocity": "Top 200 Manga Velocity",
        "strategy": "Launch on Amazon KDP + Webtoon digital pilot",
        "notes": f"Manga; Cyberpunk; {test_tag}"
    }

    saved = archive_blueprints("manga", [concept])
    assert saved == 1

    bps = get_archived_blueprints(category_key="manga", search=test_tag)
    assert len(bps) == 1
    assert bps[0]["badge"] == "SLOT MACHINE RANDOMIZER"
    assert bps[0]["title"] == concept["title"]


def test_ai_json_import_flow(test_client, test_cleanup):
    """Verifies batch import of simulated ChatGPT/Claude/Gemini JSON output."""
    test_tag = test_cleanup

    # Simulated AI output with markdown code fence
    raw_ai_output = f"""```json
[
  {{
    "title": "Chrono-Barista: Midnight Roastery [{test_tag}]",
    "badge": "AI SYNTHESIS • BESTSELLER",
    "premise": "**Setting & Tone:** Haunted Tokyo Coffee Roastery\\n\\n**Protagonist:** Disillusioned Ex-Demon Lord",
    "format": "Manga Tankobon (5\\" x 7.5\\", 192p B&W)",
    "price": "$12.99",
    "est_royalty": "$4.19 Net Royalty / Copy",
    "target_velocity": "Top 100 Manga",
    "strategy": "Launch Volume 1 on Amazon KDP",
    "notes": "Manga; Coffee; Time-Travel; {test_tag}"
  }},
  {{
    "title": "Rune Blacksmith: God-Forge [{test_tag}]",
    "badge": "AI SYNTHESIS • BESTSELLER",
    "premise": "**Setting & Tone:** Cursed Imperial Academy\\n\\n**Protagonist:** Shy Rune Blacksmith",
    "format": "Deluxe Manga (5.5\\" x 8.5\\", 208p B&W)",
    "price": "$13.99",
    "est_royalty": "$4.49 Net Royalty / Copy",
    "target_velocity": "Top 50 Manga",
    "strategy": "Early physical Kickstarter + KDP release",
    "notes": "Manga; Blacksmith; Fantasy; {test_tag}"
  }}
]
```"""

    # Clean markdown fence just like conceptRandomizer.js does
    cleaned = raw_ai_output.strip()
    if cleaned.startswith("```"):
        import re
        cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.IGNORECASE)
        cleaned = re.sub(r"```\s*$", "", cleaned).strip()

    parsed = json.loads(cleaned)
    assert len(parsed) == 2

    # Send through API
    res = test_client.post("/api/blueprints/archive", json={
        "category_key": "manga",
        "blueprints": parsed
    })
    assert res.status_code == 200
    data = res.json()
    assert data["success"] is True
    assert data["saved_count"] == 2

    # Query back
    stored = get_archived_blueprints(category_key="manga", search=test_tag)
    assert len(stored) == 2
    badges = [b["badge"] for b in stored]
    assert all("AI SYNTHESIS" in b for b in badges)
