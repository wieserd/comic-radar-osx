"""
Universal Concept Matrix Seeder (tools/concept_matrix_seeder.py)
Generates high-concept comic, manga, and graphic novel blueprints either from:
1. An external JSON matrix file (--file) with custom building blocks (Protagonists x Incidents x Twists)
2. An external JSON batch blueprints file (--blueprints)
3. Built-in commercial genre matrices (default fallback across 8 genres)
All content is saved directly into workspace.db.
"""
import sys
import os
import json
import uuid
import argparse
import datetime

# Ensure project root is in sys.path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from db.db_blueprints import archive_blueprints

# Built-in Default Commercial Matrices (8 Commercial Genres)
DEFAULT_GENRE_SPECS = [
    {
        "category_key": "manga",
        "genre_name": "Shonen & Progression Fantasy",
        "badge": "HIGH-VELOCITY SHONEN",
        "format": "Paperback (5\" x 7.5\" Manga Tankobon), B&W, 192 Pages",
        "price": "$12.99",
        "est_royalty": "$4.19 Net Royalty / Copy",
        "target_velocity": "Rank 20–45 (~60–90 copies/day • ~$7,500–$11,300/mo)",
        "strategy": "Weekly digital chapters on Webtoon/MangaPlus to build fandom, followed by 90-day physical Tankobon drops on Amazon KDP.",
        "tags": "Shonen; Action; Fantasy; Progression",
        "protagonists": [
            ("Kaelen", "an iron-willed apprentice blacksmith who cannot channel mana"),
            ("Ren", "a disgraced scout survivor of an S-rank dungeon catastrophe"),
            ("Taro", "a low-tier beast tamer bound to a dormant sovereign dragon"),
            ("Sora", "a street courier with the rare ability to rewrite weapon affinities"),
            ("Gin", "a retired martial prodigy cursed to age backwards with every duel"),
            ("Aiden", "a blind cartographer whose runic compass detects rift fractures"),
            ("Haruto", "a culinary alchemist transmuting monster cores into battle rations"),
            ("Riku", "an expelled magic knight wielding a broken living claymore")
        ],
        "inciting_incidents": [
            ("discovers an underground dungeon core that offers a leveling system banned by the High Council", "unravels an empire-wide conspiracy"),
            ("accidentally forms an unshakeable soul-pact with an exiled calamity demon", "triggers a war between guild syndicates"),
            ("awakens a forbidden bloodline technique during the annual imperial selection tournament", "puts a target on his entire village"),
            ("survives an execution in the Abyssal Trenches by consuming a petrified titan's heart", "gains forbidden regeneration at a dire cost"),
            ("inherits an ancient mechanical gauntlet that translates lost celestial martial styles", "draws the ire of the Divine Inquisitors")
        ],
        "twists": [
            "Every stage of physical growth accelerates a ticking planar rift beneath his home.",
            "His mentor was the very overlord who shattered the continent five centuries ago.",
            "His leveling speed depends entirely on defending civilian lives rather than slaying monsters.",
            "The magic academy he infiltrates is harvesting student cores to fuel a subterranean war engine.",
            "Defeating an opponent absorbs their personal regret, threatening his sanity."
        ]
    },
    {
        "category_key": "kindle_manga",
        "genre_name": "Cyberpunk, Sci-Fi & Mecha",
        "badge": "CYBERPUNK HIGH-TECH NOIR",
        "format": "Paperback (5.5\" x 8.5\" Deluxe Manga), B&W with Color Insert, 208 Pages",
        "price": "$13.99",
        "est_royalty": "$4.49 Net Royalty / Copy",
        "target_velocity": "Rank 30–60 (~45–75 copies/day • ~$6,000–$10,100/mo)",
        "strategy": "Target sci-fi and mech enthusiasts on social media with animated panels, then launch Volume 1 with exclusive concept art tiers.",
        "tags": "Cyberpunk; Sci-Fi; Mecha; Action; Female Lead",
        "protagonists": [
            ("Vesper", "a decommissioned mech pilot turned cybernetic scrap salvager"),
            ("Kira", "a rogue neural hacker possessing the last analog brain in Neo-Shinjuku"),
            ("Jax", "a debt-ridden orbital cargo hauler stuck in deep gravitational debt"),
            ("Nyx", "an undercover Android investigator investigating synthetic soul emergence"),
            ("Cid", "a cyberware mechanic who implants black-market ocular hardware in vigilantes"),
            ("Zephyr", "an atmospheric drop-shock trooper abandoned behind corporate frontlines"),
            ("Mira", "a biopunk geneticist on the run with a cloned biosphere prototype"),
            ("Dax", "a void-ship engineer who hears the consciousness of derelict stellar hulls")
        ],
        "inciting_incidents": [
            ("intercepts an encrypted data core containing the coordinates of a phantom Dyson sphere", "threatens the dominance of the Megacorp Syndicate"),
            ("discovers that the neural cyberware network is secretly erasing citizens' memories of Earth", "sparks an underground digital insurgency"),
            ("recovers an antique military mech frame containing a sentient pre-war tactical AI", "becomes the most hunted pilot in the solar system"),
            ("witnesses an orbital station's atmospheric scrubber deliberately shut down by the ruling council", "forces an impossible evacuation sprint"),
            ("hacks into an imperial quantum satellite only to realize it is observing an incoming alien swarm", "races to alert an oblivious megacity")
        ],
        "twists": [
            "His neural enhancements are slowly overwriting his childhood memories with a soldier's logs.",
            "The Megacorp CEO hunting them is his own biological parent who traded family for immortality.",
            "The AI companion guiding the ship is orchestrating events to trigger synthetic emancipation.",
            "Every jump through hyperspace causes time dilation that ages everyone they love back home.",
            "The neon metropolis is actually an isolated generation ship whose destination was lost centuries ago."
        ]
    }
]


def parse_protagonist_entry(entry):
    if isinstance(entry, (list, tuple)) and len(entry) >= 2:
        return str(entry[0]).strip(), str(entry[1]).strip()
    s = str(entry).strip()
    for sep in [" - ", ": ", ", "]:
        if sep in s:
            parts = s.split(sep, 1)
            return parts[0].strip(), parts[1].strip()
    words = s.split()
    return words[0] if words else "Protagonist", s


def parse_incident_entry(entry):
    if isinstance(entry, (list, tuple)) and len(entry) >= 2:
        return str(entry[0]).strip(), str(entry[1]).strip()
    s = str(entry).strip()
    for sep in [" - ", " ➔ ", " -> "]:
        if sep in s:
            parts = s.split(sep, 1)
            return parts[0].strip(), parts[1].strip()
    return s, "triggers an escalating conflict"


def permute_matrix_spec(spec, limit=50, batch_tag=None):
    """
    Permutes Protagonists x Incidents x Twists from a genre specification dict.
    """
    if not batch_tag:
        batch_tag = uuid.uuid4().hex[:4].upper()

    cat_key = spec.get("category_key", "manga")
    genre_name = spec.get("genre_name", "Commercial Concept")
    badge = spec.get("badge", "CONCEPT MATRIX")
    fmt = spec.get("format", 'Paperback (5" x 7.5" Manga Tankobon), B&W, 192 Pages')
    price = spec.get("price", "$12.99")
    royalty = spec.get("est_royalty", "$4.19 Net Royalty / Copy")
    velocity = spec.get("target_velocity", "Rank 30–60 (~40–70 copies/day)")
    strategy = spec.get("strategy", "Serialize chapters digitally, then drop physical volume on Amazon KDP.")
    tags = spec.get("tags", genre_name)

    protagonists = spec.get("protagonists", ["Hero - an underdog survivor"])
    incidents = spec.get("inciting_incidents") or spec.get("incidents", ["discovers a forbidden relic - triggers an escalating conflict"])
    twists = spec.get("twists", ["Their closest companion is orchestrating events from the shadows."])

    title_verbs = [
        "Awakening", "Chronicles", "Protocol", "Legacy", "Ascendance", "Vow", "Reckoning", "Genesis",
        "Incursion", "Syndicate", "Eclipse", "Vanguard", "Omen", "Sanctum", "Threshold", "Mirage",
        "Retribution", "Paradox", "Dominion", "Resurgence", "Requiem", "Covenant", "Frontier", "Odyssey"
    ]
    first_tag = tags.split(";")[0].strip() if tags else genre_name.split()[0]

    blueprints = []
    idx = 1

    for p_raw in protagonists:
        p_name, p_desc = parse_protagonist_entry(p_raw)
        for inc_raw in incidents:
            inc_act, inc_out = parse_incident_entry(inc_raw)
            for tw_raw in twists:
                twist_text = str(tw_raw).strip()
                v = title_verbs[(idx - 1) % len(title_verbs)]

                mod = idx % 4
                if mod == 0:
                    title = f"{p_name}'s {v}: {first_tag} (Vol. 1 #{idx:02d} [{batch_tag}])"
                elif mod == 1:
                    title = f"The {v} Protocol: {p_name}'s Path (Vol. 1 #{idx:02d} [{batch_tag}])"
                elif mod == 2:
                    title = f"{first_tag}: {p_name} & The {v} (Vol. 1 #{idx:02d} [{batch_tag}])"
                else:
                    title = f"{p_name}: {v} of Destiny (Vol. 1 #{idx:02d} [{batch_tag}])"

                premise = (
                    f"**Premise:** {p_name}, {p_desc}, unexpectedly {inc_act}. "
                    f"This action {inc_out}, plunging them into a desperate battle for survival.\n\n"
                    f"**Narrative Hook & Twist:** {twist_text}"
                )

                notes_parts = []
                if tags:
                    notes_parts.append(tags)
                notes_parts.append(f"Protagonist: {p_name}")
                notes_parts.append(f"Batch: {batch_tag}")
                notes_str = "; ".join(notes_parts)

                blueprints.append({
                    "category_key": cat_key,
                    "title": title,
                    "badge": badge,
                    "premise": premise,
                    "format": fmt,
                    "price": price,
                    "est_royalty": royalty,
                    "target_velocity": velocity,
                    "strategy": strategy,
                    "notes": notes_str
                })

                idx += 1
                if len(blueprints) >= limit:
                    return blueprints

    return blueprints


def load_matrix_from_json(file_path):
    """Loads matrix specification or raw blueprints from JSON file."""
    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)
    return data


def run_seeder(json_file=None, blueprints_file=None, category=None, limit=50):
    """Orchestrates generation and persistence into workspace.db."""
    all_blueprints = []

    if blueprints_file:
        print(f"Loading direct blueprints from: {blueprints_file}")
        bps = load_matrix_from_json(blueprints_file)
        if isinstance(bps, dict):
            bps = [bps]
        all_blueprints.extend(bps)

    elif json_file:
        print(f"Loading custom matrix specifications from: {json_file}")
        specs = load_matrix_from_json(json_file)
        if isinstance(specs, dict):
            specs = [specs]
        batch_id = uuid.uuid4().hex[:4].upper()
        for s in specs:
            if category:
                s["category_key"] = category
            generated = permute_matrix_spec(s, limit=limit, batch_tag=batch_id)
            print(f"  -> Generated {len(generated)} blueprints for: {s.get('badge') or s.get('genre_name') or 'Matrix'}")
            all_blueprints.extend(generated)

    else:
        print("Using default built-in commercial genre matrices...")
        batch_id = uuid.uuid4().hex[:4].upper()
        for s in DEFAULT_GENRE_SPECS:
            if category:
                s["category_key"] = category
            generated = permute_matrix_spec(s, limit=limit, batch_tag=batch_id)
            print(f"  -> Generated {len(generated)} blueprints for: {s.get('genre_name')}")
            all_blueprints.extend(generated)

    if not all_blueprints:
        print("Warning: No blueprints were generated.")
        return 0

    saved = archive_blueprints("trope_forge", all_blueprints)
    print(f"\n[OK] Successfully archived {saved} concept blueprints into workspace.db Idea Vault!")
    return saved


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Universal Concept Matrix Seeder")
    parser.add_argument("--file", "-f", help="Path to custom matrix JSON file (Protagonists x Incidents x Twists)")
    parser.add_argument("--blueprints", "-b", help="Path to ready-made blueprints JSON file")
    parser.add_argument("--category", "-c", help="Override destination category_key in database")
    parser.add_argument("--limit", "-l", type=int, default=50, help="Max concepts per genre matrix block (default 50)")

    args = parser.parse_args()
    run_seeder(json_file=args.file, blueprints_file=args.blueprints, category=args.category, limit=args.limit)
