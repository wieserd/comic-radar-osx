"""
Comic Radar OS - Trope Facets (data_seeds_trope_facets.py)
Separate filter dimensions for the Trope Dictionary:
- TYPE (exactly one per trope), GENRES (any number; none = Cross-genre), AUDIENCE (exactly one).
SEED_FACETS assigns every built-in trope explicitly. derive_facets() fills facets for user/imported/
discovered tropes that don't carry them, using keyword rules on the legacy category, role and name.
"""
import re

SET, PLOT, CHAR, REL, THEME, TONE, FMT = ("Setting & World", "Plot & Device", "Character", "Relationship",
                                          "Theme & Motif", "Tone & Mood", "Format & Visual")
TYPES = [SET, PLOT, CHAR, REL, THEME, TONE, FMT]

ACT, ADV, COM, DRA, HIS, HOR, LIT, MYS, ROM, SCI, SOL, SUP, HER = (
    "Action & Shonen", "Adventure & Fantasy", "Comedy", "Drama", "Historical", "Horror", "LitRPG & Progression",
    "Mystery & Thriller", "Romance", "Sci-Fi & Cyberpunk", "Slice of Life", "Supernatural & Paranormal",
    "Superhero & Crime")
GENRES = [ACT, ADV, COM, DRA, HIS, HOR, LIT, MYS, ROM, SCI, SOL, SUP, HER]
CROSS_GENRE = "Cross-genre"

ALL, TEEN, MAT, ADULT = "All ages", "Teen", "Mature", "Adult (18+)"
AUDIENCES = [ALL, TEEN, MAT, ADULT]

# slug -> (type, [genres], audience)
SEED_FACETS = {
    # Character archetypes
    "cute-mascot-companion": (CHAR, [ADV, COM], ALL),
    "ensemble-cast": (CHAR, [], TEEN),
    "femme-fatale-mysterious-woman": (CHAR, [MYS, HER], MAT),
    "genius-strategist": (CHAR, [MYS], TEEN),
    "lovable-idiot-hero": (CHAR, [ACT, ADV, COM], ALL),
    "mentor-s-death-fallen-mentor": (CHAR, [ACT, ADV], TEEN),
    "monstrous-protagonist": (CHAR, [HOR, ACT], MAT),
    "overpowered-protagonist": (CHAR, [ACT, LIT, COM], TEEN),
    "prophecy-destined-hero": (CHAR, [ADV, ACT], TEEN),
    "redemption-arc-reformed-villain": (CHAR, [], TEEN),
    "reluctant-hero": (CHAR, [COM, SUP], TEEN),
    "retired-badass-scary-looking-softie": (CHAR, [COM, ACT], TEEN),
    "rival-who-pushes-the-hero": (REL, [ACT], TEEN),
    "secret-identity-hero": (CHAR, [HER, COM], TEEN),
    "socially-anxious-lead": (CHAR, [COM, SOL], ALL),
    "stoic-emotionless-lead": (CHAR, [ADV, DRA], TEEN),
    "traumatic-loss-origin-catalyst": (CHAR, [HER, DRA], TEEN),
    "tsundere": (CHAR, [ROM, COM], TEEN),
    "villain-protagonist": (CHAR, [MYS, ADV], MAT),
    # Core & cross-genre
    "coming-of-age": (PLOT, [DRA, SOL], ALL),
    "cozy-slice-of-life": (TONE, [SOL], ALL),
    "found-family": (REL, [ADV, ACT, SOL], ALL),
    "heroic-journey": (PLOT, [ADV], ALL),
    "music-subculture-haven": (SET, [SOL, DRA], TEEN),
    # Cyberpunk & sci-fi
    "cyborg-identity-dissociation": (CHAR, [SCI], TEEN),
    "high-tech-low-life-slums": (SET, [SCI], MAT),
    "mecha-giant-robots": (SET, [SCI, ACT], TEEN),
    "memory-heist-neural-bleed": (PLOT, [SCI, MYS], MAT),
    "sentient-rogue-ai-contract": (CHAR, [SCI], TEEN),
    # Horror & dark fantasy
    "body-horror-visceral-mutation": (THEME, [HOR], MAT),
    "cosmic-incomprehensible-ancient-being": (THEME, [HOR, SUP], MAT),
    "cursed-relic-faustian-pact": (PLOT, [HOR, SUP], MAT),
    "descent-into-paranoia-insanity": (TONE, [HOR, MYS], MAT),
    "grimdark-antihero": (CHAR, [ADV, HOR], MAT),
    "isolated-remote-settlement": (SET, [HOR, MYS], MAT),
    "the-unspeakable-page-turn-reveal": (FMT, [HOR], MAT),
    "vampires-gothic-horror": (CHAR, [HOR, SUP, ROM], MAT),
    "zombie-outbreak": (SET, [HOR], MAT),
    # LitRPG & progression
    "betrayed-and-left-for-dead": (PLOT, [LIT, ADV], TEEN),
    "solo-dungeon-extraction": (PLOT, [LIT, ACT], TEEN),
    "system-apocalypse": (SET, [LIT, SCI], TEEN),
    "underestimated-e-rank-secret": (CHAR, [LIT, ACT], TEEN),
    "visible-hud-status-screen": (FMT, [LIT], TEEN),
    # Romance & relationships
    "arranged-marriage-of-convenience": (REL, [ROM, HIS], TEEN),
    "childhood-friends-reunion": (REL, [ROM], ALL),
    "enemies-to-lovers-slow-burn": (REL, [ROM], TEEN),
    "fake-dating-contract-relationship": (REL, [ROM, COM], TEEN),
    "forbidden-love-star-crossed": (REL, [ROM, DRA], TEEN),
    "friends-to-lovers": (REL, [ROM], ALL),
    "grumpy-x-sunshine": (REL, [ROM, COM], ALL),
    "harem-reverse-harem": (REL, [ROM, COM], TEEN),
    "human-x-non-human-romance": (REL, [ROM, SUP], TEEN),
    "love-triangle": (REL, [ROM, DRA], TEEN),
    "mistaken-identity": (PLOT, [ROM, COM], TEEN),
    "parent-child-bond": (REL, [SOL, DRA], ALL),
    "queer-romance-yuri-bl": (REL, [ROM], TEEN),
    "sibling-bond": (REL, [ADV, DRA], ALL),
    "villainess-reincarnation": (PLOT, [ROM, ADV], TEEN),
    "who-did-this-to-you": (REL, [ROM], TEEN),
    "workplace-romance": (REL, [ROM, SOL], TEEN),
    # Shonen & action
    "hyper-complex-tactical-magic": (SET, [ACT, ADV], TEEN),
    "monster-hunting-organization": (SET, [ACT, SUP], TEEN),
    "samurai-ninja-warrior-code": (THEME, [ACT, HIS], TEEN),
    "tournament-arc-escalation": (PLOT, [ACT], TEEN),
    # Story structure
    "artifact-collection-quest": (PLOT, [ADV], ALL),
    "cat-and-mouse-thriller": (PLOT, [MYS], MAT),
    "cooking-craft-mastery": (PLOT, [SOL, COM], ALL),
    "creative-profession-drama": (PLOT, [DRA, SOL], TEEN),
    "death-game-survival-arena": (PLOT, [MYS, HOR], MAT),
    "detective-case-of-the-week": (PLOT, [MYS], TEEN),
    "episodic-case-of-the-week": (PLOT, [], ALL),
    "frame-narrative-story-within-a-story": (PLOT, [DRA, HIS], TEEN),
    "heist-caper": (PLOT, [MYS, ACT], TEEN),
    "high-stakes-gambling": (PLOT, [MYS], MAT),
    "idol-entertainment-industry": (SET, [DRA], TEEN),
    "isekai-transport": (PLOT, [ADV, LIT], TEEN),
    "mystery-box-central-enigma": (PLOT, [MYS], TEEN),
    "nonlinear-flashback-reveal": (PLOT, [MYS, DRA], TEEN),
    "regression-second-chance": (PLOT, [ADV, DRA], TEEN),
    "revenge-quest": (PLOT, [ACT, DRA], MAT),
    "time-loop": (PLOT, [SCI, MYS], TEEN),
    "time-skip": (PLOT, [], TEEN),
    "training-arc": (PLOT, [ACT], ALL),
    "underdog-sports-team": (PLOT, [ACT, DRA], ALL),
    # Superhero & street noir
    "corrupt-police-political-elite": (SET, [HER, MYS], MAT),
    "legacy-hero-passing-the-mantle": (CHAR, [HER], TEEN),
    "moral-grey-vigilante-justice": (THEME, [HER], MAT),
    "psychopathic-thematic-mirror-villain": (CHAR, [HER, MYS], MAT),
    "street-level-crime-noir": (TONE, [HER, MYS], MAT),
    "superhero-team-up": (REL, [HER, ACT], TEEN),
    # Tone & format
    "gag-absurdist-comedy": (TONE, [COM], TEEN),
    "gender-bending-curse-body-swap": (PLOT, [COM, ROM], TEEN),
    "iyashikei-healing-atmosphere": (TONE, [SOL], ALL),
    "limited-palette-spot-color": (FMT, [], ALL),
    "magical-girl": (CHAR, [ADV, ACT], ALL),
    "romantic-comedy-misunderstandings": (TONE, [ROM, COM], TEEN),
    "school-life-comedy": (SET, [COM, SOL], ALL),
    "tragedy-tearjerker": (TONE, [DRA], TEEN),
    "wordless-visual-storytelling": (FMT, [], ALL),
    # Worldbuilding & setting
    "afterlife-spirit-world": (SET, [SUP, ACT], TEEN),
    "alchemy-industrial-fantasy": (SET, [ADV], TEEN),
    "epic-war-saga": (SET, [ACT, HIS], MAT),
    "expansive-adventure-world": (SET, [ADV], ALL),
    "hidden-world-behind-our-own": (SET, [SUP, ADV], TEEN),
    "historical-setting-authenticity": (SET, [HIS], TEEN),
    "journey-through-the-world": (SET, [ADV, SOL], ALL),
    "kaiju-threat": (SET, [SCI, ACT], TEEN),
    "living-dungeon-ecosystem": (SET, [ADV, LIT], ALL),
    "magic-academy-school-of-powers": (SET, [ADV, ACT], TEEN),
    "mysterious-ruins-lost-history": (SET, [ADV, MYS], TEEN),
    "mythology-reimagined": (SET, [ADV, SUP], TEEN),
    "pirates-high-seas": (SET, [ADV, ACT], ALL),
    "political-factions-court-intrigue": (SET, [HIS, DRA, ADV], TEEN),
    "post-apocalyptic-wasteland": (SET, [SCI, HOR], MAT),
    "rebuilding-civilization": (SET, [ADV, SCI], ALL),
    "soft-magic-wonder": (SET, [ADV], ALL),
    "space-opera": (SET, [SCI, ADV], TEEN),
    "superpowered-society": (SET, [HER, ACT], TEEN),
    "walled-city-last-bastion": (SET, [MYS, SCI], TEEN),
    "yokai-folklore-world": (SET, [SUP, SOL], TEEN),
}

# ----------------- Keyword rules for tropes without explicit facets -----------------
_AUDIENCE_ADULT = ["hentai", "erotic", "erotica", "fetish", "explicit", "xxx", "18+", "porn", "smut", "nsfw"]
_AUDIENCE_MATURE = ["ecchi", "adult", "sexual", "sensual", "mature", "seduction", "infidelity", "affair"]
_TYPE_RULES = [  # checked in order against "category role name"
    (THEME, ["fetish", "fetishes", "motif", "motifs", "theme", "themes", "kink", "transformation"]),
    (FMT, ["visual", "visuals", "format", "panel", "art style", "design", "doujinshi", "dojinshi", "conventions"]),
    (TONE, ["tone", "mood", "atmosphere", "comedy", "parody", "satire", "tearjerker"]),
    (SET, ["setting", "settings", "world", "worldbuilding", "place", "academy", "school", "city", "dungeon", "club", "hotel"]),
    (REL, ["relationship", "relationships", "romance dynamic", "romantic", "couple", "pairing", "dynamic", "dynamics", "lover", "love"]),
    (CHAR, ["character", "characters", "archetype", "archetypes", "persona", "hero", "villain", "protagonist", "mentor"]),
    (PLOT, ["plot", "device", "devices", "catalyst", "structure", "framework", "arc", "story"]),
]
_GENRE_RULES = [
    (HOR, ["horror", "gothic", "zombie", "dark fantasy"]),
    (ROM, ["romance", "romantic", "love", "lover", "yuri", "yaoi", "boys love", "dating"]),
    (SUP, ["supernatural", "paranormal", "demon", "succubus", "incubus", "spirit", "ghost", "vampire", "witch", "yokai", "haunted"]),
    (ADV, ["fantasy", "adventure", "quest", "magic"]),
    (SCI, ["science fiction", "sci-fi", "scifi", "cyber", "android", "robot", "clone", "space"]),
    (COM, ["comedy", "parody", "gag", "comedic"]),
    (DRA, ["drama"]),
    (MYS, ["mystery", "thriller", "detective", "suspense"]),
    (HIS, ["historical", "history", "period"]),
    (HER, ["superhero", "crime", "noir", "vigilante"]),
    (ACT, ["shonen", "action", "battle", "martial"]),
    (LIT, ["litrpg", "progression", "system", "leveling"]),
    (SOL, ["slice of life", "cozy", "daily life", "iyashikei"]),
]


def _has(text: str, words: list) -> bool:
    return any(re.search(r"(?<![\w])" + re.escape(w) + r"(?![\w])", text) for w in words)


def derive_facets(category: str = "", role: str = "", name: str = "", kdp_safe=1) -> tuple:
    """Best-effort (type, genres, audience) from legacy fields. Used only when a trope has no facets."""
    cat, rl, nm = (category or "").lower(), (role or "").lower(), (name or "").lower()
    blob = f"{cat} {rl} {nm}"
    audience = ADULT if _has(blob, _AUDIENCE_ADULT) else MAT if (_has(blob, _AUDIENCE_MATURE) or not kdp_safe) else TEEN
    trope_type = next((t for t, words in _TYPE_RULES if _has(cat, words)), None) \
        or next((t for t, words in _TYPE_RULES if _has(f"{rl} {nm}", words)), PLOT)
    genres = [g for g, words in _GENRE_RULES if _has(blob, words)][:4]
    return trope_type, genres, audience


def normalize_type(value):
    v = (value or "").strip().lower()
    return next((t for t in TYPES if t.lower() == v), None)


def normalize_genre(value):
    v = (value or "").strip().lower()
    return next((g for g in GENRES if g.lower() == v), None)


def normalize_audience(value):
    v = (value or "").strip().lower()
    aliases = {"all": ALL, "kids": ALL, "everyone": ALL, "18+": ADULT, "adult": ADULT, "nsfw": ADULT, "explicit": ADULT}
    return next((a for a in AUDIENCES if a.lower() == v), aliases.get(v))


# Search words that select a filter chip instead of free-text searching.
SEARCH_WORD_FILTERS = {
    "genre": {"horror": HOR, "romance": ROM, "comedy": COM, "drama": DRA, "historical": HIS, "mystery": MYS,
              "thriller": MYS, "sci-fi": SCI, "scifi": SCI, "science fiction": SCI, "cyberpunk": SCI,
              "supernatural": SUP, "paranormal": SUP, "superhero": HER, "crime": HER, "action": ACT,
              "shonen": ACT, "shounen": ACT, "adventure": ADV, "fantasy": ADV, "litrpg": LIT,
              "progression": LIT, "slice of life": SOL},
    "type": {"setting": SET, "settings": SET, "character": CHAR, "characters": CHAR, "relationship": REL,
             "relationships": REL, "plot": PLOT, "theme": THEME, "themes": THEME, "motif": THEME,
             "tone": TONE, "mood": TONE, "format": FMT, "visual": FMT},
    "audience": {"all ages": ALL, "kids": ALL, "teen": TEEN, "mature": MAT, "adult": ADULT, "18+": ADULT,
                 "nsfw": ADULT, "explicit": ADULT},
}
