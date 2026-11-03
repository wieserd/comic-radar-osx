"""
Comic Radar OS - Trope Dictionary Extensions (data_seeds_trope_extensions.py)
1. NEW_TROPES: cross-genre tropes detected by trope_engine.py that were missing from LANDMARK_TROPES.
2. TROPE_ENRICHMENTS: aliases, reader psychology, action vectors, case studies and title signals
   for every seeded trope. Title signals are matched against real scanned bestseller titles to
   derive best-practice example ASINs (no hand-typed ASINs are stored here).
"""

NEW_TROPES = {
    "found-family": {
        "slug": "found-family", "trope_name": "Found Family / Motley Crew", "category": "Core & Cross-Genre",
        "narrative_role": "Group Dynamics", "buyer_search_intent": "Belonging & Loyalty Comfort",
        "frequency_score": 90, "kdp_safe": 1,
        "description": "Isolated misfits forge a fierce, voluntary kinship that is stronger than blood ties.",
        "blurb_hook_example": "They were a thief, a disgraced knight and a runaway witch. Now they're the only family each other has.",
        "recommended_pairings": ["Coming of Age / Self-Discovery", "Grimdark / Morally Grey Antihero", "Tournament Arc Escalation"],
        "kdp_keywords": ["found family graphic novel", "misfit crew adventure comic", "found family fantasy manga"]
    },
    "coming-of-age": {
        "slug": "coming-of-age", "trope_name": "Coming of Age / Self-Discovery", "category": "Core & Cross-Genre",
        "narrative_role": "Story Framework", "buyer_search_intent": "Identity & Growth Resonance",
        "frequency_score": 88, "kdp_safe": 1,
        "description": "A young protagonist navigates the painful, rewarding transition into self-knowledge and independence.",
        "blurb_hook_example": "Sixteen, new town, no friends, and one summer to figure out who she actually is.",
        "recommended_pairings": ["Friends to Lovers", "Found Family / Motley Crew", "Cozy Slice of Life"],
        "kdp_keywords": ["coming of age graphic novel", "young adult self discovery comic", "teen identity graphic novel"]
    },
    "cozy-slice-of-life": {
        "slug": "cozy-slice-of-life", "trope_name": "Cozy Slice of Life", "category": "Core & Cross-Genre",
        "narrative_role": "Tone Archetype", "buyer_search_intent": "Low-Stakes Comfort Reading",
        "frequency_score": 84, "kdp_safe": 1,
        "description": "Gentle focus on everyday routines, warm relationships and comforting places instead of high-stakes plot.",
        "blurb_hook_example": "A tiny café, one stubborn cat and the regulars who slowly become her whole world.",
        "recommended_pairings": ["Found Family / Motley Crew", "Grumpy x Sunshine Pairing", "Coming of Age / Self-Discovery"],
        "kdp_keywords": ["cozy slice of life manga", "wholesome comfort graphic novel", "cozy cafe comic"]
    },
    "grimdark-antihero": {
        "slug": "grimdark-antihero", "trope_name": "Grimdark / Morally Grey Antihero", "category": "Horror & Dark Fantasy",
        "narrative_role": "Character Archetype", "buyer_search_intent": "Moral Ambiguity & Catharsis",
        "frequency_score": 86, "kdp_safe": 1,
        "description": "A protagonist in a brutal world who survives by compromising ideals; readers root for them despite their methods.",
        "blurb_hook_example": "He swore to protect the kingdom. He never promised to be kind about it.",
        "recommended_pairings": ["Moral Grey Vigilante Justice", "Body Horror & Visceral Mutation", "Found Family / Motley Crew"],
        "kdp_keywords": ["dark fantasy antihero manga", "grimdark graphic novel", "morally grey protagonist comic"]
    },
    "mistaken-identity": {
        "slug": "mistaken-identity", "trope_name": "Mistaken Identity / Secret Persona", "category": "Romance & Drama",
        "narrative_role": "Character Dynamics", "buyer_search_intent": "Dramatic Irony & Reveal Anticipation",
        "frequency_score": 85, "kdp_safe": 1,
        "description": "One character hides or misreads a true identity, so the reader knows more than the cast and waits for the reveal.",
        "blurb_hook_example": "Her crush at the record store is the coolest guy she's ever met. He's also the quiet girl who sits behind her in class.",
        "recommended_pairings": ["Enemies-to-Lovers Slow Burn", "Music & Subculture Haven", "Coming of Age / Self-Discovery"],
        "kdp_keywords": ["mistaken identity romance manga", "secret identity romcom comic", "hidden identity graphic novel"]
    },
    "friends-to-lovers": {
        "slug": "friends-to-lovers", "trope_name": "Friends to Lovers", "category": "Romance & Drama",
        "narrative_role": "Romance Dynamic", "buyer_search_intent": "Safe Emotional Payoff",
        "frequency_score": 87, "kdp_safe": 1,
        "description": "An established friendship slowly turns romantic, with the fear of losing the friendship as the core tension.",
        "blurb_hook_example": "They've been best friends since they were six. That was the problem.",
        "recommended_pairings": ["Coming of Age / Self-Discovery", "Grumpy x Sunshine Pairing", "Cozy Slice of Life"],
        "kdp_keywords": ["friends to lovers graphic novel", "best friends romance manga", "sweet romance comic"]
    },
    "music-subculture-haven": {
        "slug": "music-subculture-haven", "trope_name": "Music & Subculture Haven", "category": "Core & Cross-Genre",
        "narrative_role": "Setting & Worldbuilding", "buyer_search_intent": "Subcultural Belonging & Nostalgia",
        "frequency_score": 80, "kdp_safe": 1,
        "description": "A band, record store or scene acts as a refuge where characters can be their real selves; real cultural references add credibility.",
        "blurb_hook_example": "Every Friday at the record store, she gets to be someone else.",
        "recommended_pairings": ["Mistaken Identity / Secret Persona", "Coming of Age / Self-Discovery", "Found Family / Motley Crew"],
        "kdp_keywords": ["music manga graphic novel", "band romance comic", "rock subculture graphic novel"]
    },
    "heroic-journey": {
        "slug": "heroic-journey", "trope_name": "Heroic Journey / Protagonist Arc", "category": "Core & Cross-Genre",
        "narrative_role": "Story Framework", "buyer_search_intent": "Aspirational Transformation",
        "frequency_score": 82, "kdp_safe": 1,
        "description": "A lead leaves the ordinary world, faces escalating trials and returns transformed.",
        "blurb_hook_example": "A farm kid with a borrowed sword and no plan. The prophecy picked the wrong hero—or did it?",
        "recommended_pairings": ["Found Family / Motley Crew", "Tournament Arc Escalation", "Underestimated E-Rank Secret Power"],
        "kdp_keywords": ["fantasy adventure graphic novel", "hero journey comic", "epic quest manga"]
    }
}

def _e(aliases, why, action, cases, signals):
    return {"aliases": aliases, "why_it_pulls": why, "action_vector": action,
            "case_studies": [{"work": w, "detail": d} for w, d in cases], "title_signals": signals}

TROPE_ENRICHMENTS = {
    "visible-hud-status-screen": _e(
        ["litrpg", "system", "status screen", "leveling", "level up", "progression", "power escalation", "dungeon progression", "progression / power escalation"],
        "Numbers make growth visible. Every stat jump is a small reward, which keeps readers turning pages for the next upgrade.",
        "Show the system screen early (page 1–3), keep stat names consistent, and pay off at least one visible level-up per chapter.",
        [("Solo Leveling", "Status windows and rank-ups drive the entire pacing."), ("The Beginning After the End", "Mana-core stages give clear growth milestones.")],
        ["solo leveling", "beginning after the end", "dungeon crawler carl", "omniscient reader"]),
    "solo-dungeon-extraction": _e(
        ["dungeon", "dungeon raid", "gate", "raid", "solo hunter"],
        "Danger plus loot. Each dungeon run is a self-contained arc with a clear win condition and a reward.",
        "Structure arcs as entry → escalation → boss → loot. Make the loot change what the hero can do next.",
        [("Solo Leveling", "Solo gate runs with escalating bosses."), ("Dungeon Crawler Carl", "Floor-by-floor dungeon structure adapted to graphic novel.")],
        ["solo leveling", "dungeon crawler carl", "delicious in dungeon", "dungeon meshi"]),
    "underestimated-e-rank-secret": _e(
        ["underdog", "weakest", "e-rank", "hidden power", "secret power", "zero to hero"],
        "Readers love seeing people who dismissed the hero proven wrong. The gap between perceived and real power creates satisfying reveal scenes.",
        "Establish the humiliation clearly, then delay the full reveal. Let side characters react on-panel.",
        [("Solo Leveling", "\"World's weakest hunter\" premise."), ("Mob Psycho 100", "Unassuming boy hiding overwhelming psychic power.")],
        ["solo leveling", "mob psycho"]),
    "enemies-to-lovers-slow-burn": _e(
        ["enemies to lovers", "slow burn", "slow burn romance", "rivals to lovers", "hate to love"],
        "Built-up tension makes the eventual payoff feel earned. Readers stay for the near-misses and the slow thaw.",
        "Give both leads a legitimate reason to clash. Mark each small softening beat visually (a glance, a held hand).",
        [("Lore Olympus", "Slow-burn romance across a long webcomic run."), ("Kaguya-sama: Love Is War", "Mutual pride turns romance into a battle of wits.")],
        ["lore olympus", "kaguya"]),
    "who-did-this-to-you": _e(
        ["protective", "who did this to you", "protective hero"],
        "A protective outburst proves devotion in action, not words. It's one of the most shared romance panels on social media.",
        "Set up the hurt first, then deliver the protective moment as a full-page or splash panel.",
        [("Lore Olympus", "Hades' protective moments are heavily shared fan panels."), ("Yona of the Dawn", "Protective guardian dynamic drives emotional peaks.")],
        ["lore olympus", "yona of the dawn"]),
    "grumpy-x-sunshine": _e(
        ["grumpy sunshine", "grumpy x sunshine", "opposites attract", "touch-starved tyrant softening"],
        "Contrast creates instant chemistry and comedy. The grumpy one softening only for the sunny one is the payoff.",
        "Make the contrast visible in character design (color, posture). Let the grumpy lead's soft moments be rare.",
        [("Heartstopper", "Quiet Charlie and cheerful Nick as a contrast pairing."), ("Spy x Family", "Stoic Loid against chaotic Anya and Yor.")],
        ["heartstopper", "spy x family"]),
    "cosmic-incomprehensible-ancient-being": _e(
        ["cosmic horror", "lovecraftian", "eldritch", "ancient being"],
        "The unknown is scarier than any monster you can fully see. Readers enjoy the dread of facing something beyond understanding.",
        "Never fully show the entity. Use scale, fragments and character reactions instead.",
        [("Uzumaki (Junji Ito)", "A town consumed by an incomprehensible spiral force."), ("At the Mountains of Madness (Gou Tanabe)", "Manga adaptation of Lovecraft.")],
        ["uzumaki", "junji ito", "lovecraft", "mountains of madness"]),
    "body-horror-visceral-mutation": _e(
        ["body horror", "mutation", "transformation horror"],
        "Bodies changing against their will hit a primal fear. Comics can show it in a way prose can't.",
        "Build the transformation over several pages. Pair it with an emotional loss, not only gore.",
        [("Chainsaw Man", "Devil fusion and grotesque transformations."), ("Parasyte", "Alien parasites reshaping human bodies.")],
        ["chainsaw man", "parasyte", "junji ito", "tomie"]),
    "the-unspeakable-page-turn-reveal": _e(
        ["page turn", "jump scare", "reveal", "page-turn jump scare", "the unspeakable page-turn jump scare"],
        "The physical page turn is a horror tool unique to print. Hiding the reveal behind it delivers a real jolt.",
        "Place the reveal on an even-numbered (left) page so it only shows after the turn. Keep the preceding page quiet.",
        [("Uzumaki (Junji Ito)", "Ito's signature full-page reveals after page turns."), ("Tomie (Junji Ito)", "Shock reveals timed to page turns.")],
        ["uzumaki", "junji ito", "tomie"]),
    "moral-grey-vigilante-justice": _e(
        ["vigilante", "antihero", "street justice", "morally grey"],
        "Readers want to see justice delivered when systems fail, and the moral cost keeps it interesting.",
        "Show the failure of official justice first. Make every vigilante act cost the hero something.",
        [("Batman: Year One", "Street-level vigilante origin in a corrupt city."), ("The Punisher", "Lethal vigilante justice with moral weight.")],
        ["batman", "punisher", "daredevil"]),
    "psychopathic-thematic-mirror-villain": _e(
        ["mirror villain", "villain", "nemesis", "joker"],
        "A villain who reflects the hero's flaws makes the conflict personal, and every clash also tests the hero's values.",
        "Give the villain a philosophy that's partly right. Let them say what the hero secretly fears.",
        [("Batman: The Killing Joke", "The Joker as Batman's dark mirror."), ("Death Note", "Light and L as opposing mirrors of justice.")],
        ["killing joke", "batman", "death note"]),
    "sentient-rogue-ai-contract": _e(
        ["ai", "rogue ai", "android", "robot"],
        "AI characters let stories explore what it means to be human, a question readers find endlessly compelling.",
        "Give the AI a clear goal and one surprising humane trait. Make the human-AI deal costly for both.",
        [("Ghost in the Shell", "Cyborg identity and AI consciousness."), ("Pluto (Naoki Urasawa)", "Robot detective investigating robot murders.")],
        ["ghost in the shell", "pluto", "astro boy"]),
    "high-tech-low-life-slums": _e(
        ["cyberpunk", "dystopia", "tech dystopia", "cyberpunk / tech dystopia", "neon city"],
        "Gritty neon cities give strong visuals and a built-in underdog fight against corporate power.",
        "Contrast gleaming corporate towers with crowded street-level panels. Use a limited neon palette.",
        [("Akira", "Neo-Tokyo's biker gangs against military power."), ("Battle Angel Alita", "Scrapyard life beneath a floating elite city.")],
        ["akira", "battle angel", "alita", "cyberpunk"]),
    "tournament-arc-escalation": _e(
        ["tournament", "tournament arc", "battle tournament", "competition"],
        "A tournament gives a clear bracket, stakes and a parade of rivals—built-in structure readers instantly understand.",
        "Introduce the bracket early, give each opponent a distinct gimmick, and save one upset for the middle rounds.",
        [("Dragon Ball", "The World Martial Arts Tournament arcs."), ("My Hero Academia", "Sports Festival tournament arc.")],
        ["dragon ball", "my hero academia", "hunter x hunter", "naruto"]),
    "hyper-complex-tactical-magic": _e(
        ["hard magic", "magic system", "power system", "tactical battles"],
        "Clear rules let readers predict and theorize. Fights become puzzles, which drives online discussion.",
        "Write down the rules and costs, reveal them gradually, and win fights through clever use rather than raw power.",
        [("Jujutsu Kaisen", "Cursed techniques with explicit rules and binding vows."), ("Hunter x Hunter", "Nen system with conditions and limits.")],
        ["jujutsu kaisen", "hunter x hunter", "fullmetal alchemist"]),
    "found-family": _e(
        ["found family", "motley crew", "found family / motley crew", "misfits", "crew"],
        "Belonging is a universal craving. Watching outsiders choose each other is deeply comforting.",
        "Give each member a distinct role and wound. Let the group save one member at real cost.",
        [("One Piece", "The Straw Hat crew as the archetypal found family."), ("Spy x Family", "A fake family that becomes real.")],
        ["one piece", "spy x family", "fullmetal alchemist"]),
    "coming-of-age": _e(
        ["coming of age", "self-discovery", "coming of age / self-discovery", "growing up", "teen"],
        "Readers revisit their own formative years or live through the hero's. Strong for YA and crossover audiences.",
        "Tie the external plot to one internal question the hero answers by the end.",
        [("Heartstopper", "Teen identity and first love."), ("Smile (Raina Telgemeier)", "Middle-school growing pains.")],
        ["heartstopper", "raina telgemeier"]),
    "cozy-slice-of-life": _e(
        ["slice of life", "cozy", "cozy slice of life", "wholesome", "iyashikei"],
        "A low-stress escape. Readers come back for comfort, which builds loyal multi-volume readership.",
        "Keep stakes personal and small. Invest in recurring places (shop, café) and seasonal rhythm.",
        [("Yotsuba&!", "Everyday wonder through a child's eyes."), ("Frieren: Beyond Journey's End", "Quiet reflective travel after the adventure.")],
        ["yotsuba", "frieren", "the way of the househusband"]),
    "grimdark-antihero": _e(
        ["grimdark", "antihero", "dark fantasy", "grimdark / morally grey antihero", "revenge"],
        "Harsh worlds make every small victory feel earned, and a compromised hero is unpredictable.",
        "Set clear lines the hero won't cross, then test them. Balance darkness with one source of warmth.",
        [("Berserk", "Guts' brutal revenge in a merciless world."), ("Vinland Saga", "Revenge-driven warrior's long road to redemption.")],
        ["berserk", "vinland saga", "chainsaw man"]),
    "mistaken-identity": _e(
        ["mistaken identity", "secret identity", "androgynous", "mistaken identity / androgynous persona", "disguise"],
        "Dramatic irony: the reader knows the truth, the characters don't. Every interaction gets an extra layer of tension.",
        "Reveal the truth to the reader early, delay it for the characters, and plan the reveal scene as the volume climax.",
        [("The Guy She Was Interested in Wasn't a Guy at All", "Record-store crush is secretly a female classmate."), ("Ouran High School Host Club", "Heroine mistaken for a boy joins a host club.")],
        ["wasn't a guy", "ouran", "ranma"]),
    "friends-to-lovers": _e(
        ["friends to lovers", "best friends", "friends to lovers / opposites attract", "childhood friends"],
        "Low-risk romance with high emotional stakes: the fear of ruining the friendship.",
        "Show the friendship's history in small flashbacks. Make the confession moment cost something.",
        [("Heartstopper", "Friendship slowly turning into romance."), ("Horimiya", "Classmates' friendship deepening into love.")],
        ["heartstopper", "horimiya"]),
    "music-subculture-haven": _e(
        ["music", "band", "record store", "subculture", "rock", "90s/00s rock music subculture"],
        "Real scenes and references give authenticity and attract existing fans of that music or culture.",
        "Use specific real references (bands, albums, venues) and draw instruments and spaces accurately.",
        [("Bocchi the Rock!", "Shy guitarist finds her place in a band."), ("Nana (Ai Yazawa)", "Punk band life and friendship in Tokyo.")],
        ["bocchi", "nana", "beck", "wasn't a guy"]),
    "heroic-journey": _e(
        ["hero's journey", "heroic journey", "heroic journey / protagonist arc", "quest", "chosen one"],
        "The oldest story shape. Readers instantly understand the stakes and enjoy watching transformation.",
        "Make the call to adventure personal and the return show visible change.",
        [("Bone (Jeff Smith)", "Cousins swept into an epic fantasy quest."), ("Amulet (Kazu Kibuishi)", "Siblings on a quest in a magical world.")],
        ["amulet", "wings of fire"])
}
