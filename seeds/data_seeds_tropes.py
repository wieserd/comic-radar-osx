"""
Comic Radar OS - Landmark Tropes Knowledge Registry (data_seeds_tropes.py)
Institutional intelligence on high-intent narrative tropes, reader psychology, and KDP keywords.
Used to seed knowledge_tropes.db and power Trope DNA analysis.
"""

LANDMARK_TROPES = {
    # 1. Progression Fantasy & LitRPG
    "visible-hud-status-screen": {
        "slug": "visible-hud-status-screen",
        "trope_name": "Visible HUD Status Screen & Leveling",
        "category": "LitRPG & Progression",
        "narrative_role": "Progression Mechanics",
        "buyer_search_intent": "Measurable Power Wish-Fulfillment",
        "frequency_score": 96,
        "kdp_safe": 1,
        "description": "Characters interact directly with holographic blue stat menus, skill rank-ups (E-Rank to S-Rank), and numerical ability points.",
        "blurb_hook_example": "[SYSTEM INITIALIZED: Congratulations Hunter, you have unlocked the only Uncapped Necromancy Class on Earth.]",
        "recommended_pairings": ["Solo Dungeon Extraction", "Underestimated E-Rank Secret", "System Apocalypse"],
        "kdp_keywords": ["litrpg graphic novel", "system progression fantasy comic", "stat screen webtoon", "solo hunter manhwa", "dungeon leveling comic"]
    },
    "solo-dungeon-extraction": {
        "slug": "solo-dungeon-extraction",
        "trope_name": "Solo Dungeon Extraction & Raiding",
        "category": "LitRPG & Progression",
        "narrative_role": "Core Combat Loop",
        "buyer_search_intent": "High-Stakes Tactical Mastery",
        "frequency_score": 88,
        "kdp_safe": 1,
        "description": "A lone protagonist entering closed dimensional tears, labyrinth dungeons, or monster gates alone to harvest rare crystals and level up in secret.",
        "blurb_hook_example": "When the Red Gate slammed shut, the raid team panicked. He smiled—because in the dark, no one could report what he was about to do.",
        "recommended_pairings": ["Visible HUD Status Screen", "Reincarnated with Cheating Skill", "Betrayed and Left for Dead"],
        "kdp_keywords": ["dungeon crawl graphic novel", "solo raid comic", "gate hunter manhwa", "fantasy labyrinth adventure", "dungeon extraction litrpg"]
    },
    "underestimated-e-rank-secret": {
        "slug": "underestimated-e-rank-secret",
        "trope_name": "Underestimated E-Rank Secret Power",
        "category": "LitRPG & Progression",
        "narrative_role": "Cathartic Underdog Payoff",
        "buyer_search_intent": "Vindication & Status Reversal",
        "frequency_score": 92,
        "kdp_safe": 1,
        "description": "The protagonist is mocked for holding the lowest possible rank or a supposedly useless crafting class, which is secretly brokenly overpowered.",
        "blurb_hook_example": "They called his cleaning skill useless. They didn't realize that in high-tier dungeons, 'cleaning' can erase matter itself.",
        "recommended_pairings": ["Visible HUD Status Screen", "Betrayed and Left for Dead in Abyss", "Crafting Army Building"],
        "kdp_keywords": ["weak to strong manga", "underdog progression comic", "overpowered secret class", "hidden rank hunter", "e rank awakening manhwa"]
    },

    # 2. Romantasy & Paranormal Romance
    "enemies-to-lovers-slow-burn": {
        "slug": "enemies-to-lovers-slow-burn",
        "trope_name": "Enemies-to-Lovers Slow Burn",
        "category": "Romance & Drama",
        "narrative_role": "Primary Romance Arc",
        "buyer_search_intent": "Anticipation & Emotional Catharsis",
        "frequency_score": 98,
        "kdp_safe": 1,
        "description": "Deadly ideological enemies forced into prolonged proximity, progressing through begrudging respect and intense friction into fierce romantic devotion.",
        "blurb_hook_example": "She was trained to slit his throat on sight. He was commanded to put her kingdom to the torch. Neither anticipated the poison of desiring the blade.",
        "recommended_pairings": ["Arranged Marriage of Convenience", "'Who Did This to You?' Protective Climax", "Fae Court Royal Intrigue"],
        "kdp_keywords": ["enemies to lovers graphic novel", "romantasy comic", "slow burn fantasy romance", "fae court comic book", "ya romantasy paperback"]
    },
    "who-did-this-to-you": {
        "slug": "who-did-this-to-you",
        "trope_name": "'Who Did This to You?' Protective Climax",
        "category": "Romance & Drama",
        "narrative_role": "Viral Climax Beat",
        "buyer_search_intent": "Protective Fierceness & High Validation",
        "frequency_score": 94,
        "kdp_safe": 1,
        "description": "A feared, emotionally guarded antihero discovers their love interest wounded, triggering an unhinged, protective retribution rampage.",
        "blurb_hook_example": "The warlord took one look at the bruises on her wrist and dropped his chalice. His voice was deathly quiet: 'Give me their names.'",
        "recommended_pairings": ["Enemies-to-Lovers Slow Burn", "Touch-Starved Tyrant Softening", "Forbidden Royal Romance"],
        "kdp_keywords": ["morally grey hero comic", "who did this to you trope", "protective alpha romance graphic novel", "dark romance manga", "booktok romance comic"]
    },
    "grumpy-x-sunshine": {
        "slug": "grumpy-x-sunshine",
        "trope_name": "Grumpy x Sunshine Pairing",
        "category": "Romance & Drama",
        "narrative_role": "Tonal Contrast Dynamic",
        "buyer_search_intent": "Wholesome Comfort & Banter",
        "frequency_score": 89,
        "kdp_safe": 1,
        "description": "A cynical, stoic, world-weary figure paired with an irrepressibly optimistic, bubbly protagonist who refuses to be deterred by their scowl.",
        "blurb_hook_example": "He rules the realm of the dead and hates small talk. She is the goddess of spring and brought potted daisies into his dungeon throne room.",
        "recommended_pairings": ["Enemies-to-Lovers Slow Burn", "Modern Mythological Retelling", "Cozy Wholesome Queer Euphoria"],
        "kdp_keywords": ["grumpy sunshine graphic novel", "lore olympus style comic", "cute romance comic paperback", "opposites attract webtoon", "cozy fantasy romance"]
    },

    # 3. Horror & Dark Fantasy
    "cosmic-incomprehensible-ancient-being": {
        "slug": "cosmic-incomprehensible-ancient-being",
        "trope_name": "Cosmic Incomprehensible Ancient Being",
        "category": "Horror & Dark Fantasy",
        "narrative_role": "Existential Dread Catalyst",
        "buyer_search_intent": "Philosophical Terror & Awe",
        "frequency_score": 91,
        "kdp_safe": 1,
        "description": "Monsters whose true geometry cannot be processed by human eyesight, driving mortals insane simply by revealing their non-Euclidean biology.",
        "blurb_hook_example": "The sky didn't turn black; it opened like an eye. And beneath that colossal iris, every telescope lens in the city began to bleed.",
        "recommended_pairings": ["Descent into Paranoia & Insanity", "Isolated Remote Settlement", "Body Horror & Visceral Mutation"],
        "kdp_keywords": ["lovecraftian graphic novel", "cosmic dread comic book", "eldritch horror manga", "weird fiction graphic novel", "dark gothic fantasy comic"]
    },
    "body-horror-visceral-mutation": {
        "slug": "body-horror-visceral-mutation",
        "trope_name": "Body Horror & Visceral Mutation",
        "category": "Horror & Dark Fantasy",
        "narrative_role": "Shock & Biological Violation",
        "buyer_search_intent": "Visceral Physical Thrill",
        "frequency_score": 86,
        "kdp_safe": 1,
        "description": "Flesh, bones, and teeth warping into unnatural configurations, mechanical intrusions, or spiraling anatomical corruptions.",
        "blurb_hook_example": "It started under her fingernail—a tiny ceramic spiral. By Tuesday morning, her spine had begun to curl.",
        "recommended_pairings": ["Cosmic Incomprehensible Ancient Being", "The Unspeakable Page-Turn Jump Scare", "Descent into Paranoia"],
        "kdp_keywords": ["junji ito style horror", "body horror manga", "visceral mutation comic", "dark psychological horror graphic novel", "gross anatomy comic"]
    },
    "the-unspeakable-page-turn-reveal": {
        "slug": "the-unspeakable-page-turn-reveal",
        "trope_name": "The Unspeakable Page-Turn Reveal",
        "category": "Horror & Dark Fantasy",
        "narrative_role": "Pacing & Shock Mechanics",
        "buyer_search_intent": "Tactile Fear & Uncontrollable Compulsion",
        "frequency_score": 95,
        "kdp_safe": 1,
        "description": "Meticulously engineering suspense on even-numbered pages so the climax splash page of terror strikes only upon turning the physical paper leaf.",
        "blurb_hook_example": "You hear the breathing behind the door. You know you shouldn't turn the page. You turn it anyway.",
        "recommended_pairings": ["Body Horror & Visceral Mutation", "Isolated Remote Settlement", "Cursed Relic / Faustian Pact"],
        "kdp_keywords": ["horror manga jump scare", "suspense graphic novel", "page turn horror comic", "scary comic book paperback", "macabre sequential art"]
    },

    # 4. Superhero & Vigilante Noir
    "moral-grey-vigilante-justice": {
        "slug": "moral-grey-vigilante-justice",
        "trope_name": "Moral Grey Vigilante Justice",
        "category": "Superhero & Street Noir",
        "narrative_role": "Antihero Archetype",
        "buyer_search_intent": "Uncompromising Retribution",
        "frequency_score": 93,
        "kdp_safe": 1,
        "description": "A masked or shadowed protagonist who operates outside broken legal systems, executing brutal justice on criminals the courts cannot touch.",
        "blurb_hook_example": "The police wear badges and wait for warrants. He wears Kevlar and leaves broken knees in the gutters.",
        "recommended_pairings": ["Corrupt Police / Political Elite", "Traumatic Loss Origin Catalyst", "Psychopathic Thematic Mirror Villain"],
        "kdp_keywords": ["vigilante graphic novel", "dark superhero trade paperback", "street noir comic book", "grim vigilante comic", "batman style graphic novel"]
    },
    "psychopathic-thematic-mirror-villain": {
        "slug": "psychopathic-thematic-mirror-villain",
        "trope_name": "Psychopathic Thematic Mirror Villain",
        "category": "Superhero & Street Noir",
        "narrative_role": "Nemesis Dynamic",
        "buyer_search_intent": "Intellectual Duel & Moral Tension",
        "frequency_score": 87,
        "kdp_safe": 1,
        "description": "The antagonist is a distorted reflection of the hero who suffered identical trauma but concluded that the world deserves total nihilistic burning.",
        "blurb_hook_example": "'We were in the same burning orphanage, detective,' the smile cracked across his scarred chin. 'You decided to become the lock. I became the gasoline.'",
        "recommended_pairings": ["Moral Grey Vigilante Justice", "Corrupt Police / Political Elite", "Collateral Damage Guilt Arc"],
        "kdp_keywords": ["superhero nemesis comic", "detective noir graphic novel", "mirror villain comic book", "psychological crime thriller comic", "indie superhero graphic novel"]
    },

    # 5. Cyberpunk & Sci-Fi Noir
    "sentient-rogue-ai-contract": {
        "slug": "sentient-rogue-ai-contract",
        "trope_name": "Sentient Rogue AI Contract",
        "category": "Cyberpunk & Sci-Fi",
        "narrative_role": "Existential Mystery Hook",
        "buyer_search_intent": "Techno-Paranoia & Transhumanism",
        "frequency_score": 85,
        "kdp_safe": 1,
        "description": "An illegal military-grade artificial intelligence hiding inside the protagonist's neural cyberware, offering godlike hacking in exchange for physical autonomy.",
        "blurb_hook_example": "Her ocular display flickered red. [CONTRACT ACTIVE: I'll decrypt the corporation's firing codes if you let me control your left arm for twelve seconds.]",
        "recommended_pairings": ["High-Tech Low-Life Slums", "Memory Heist / Neural Bleed", "Cyborg Identity Dissociation"],
        "kdp_keywords": ["cyberpunk graphic novel", "ai sci fi comic", "neural cyberware comic book", "dystopian cyberpunk manga", "transhumanist graphic novel"]
    },
    "high-tech-low-life-slums": {
        "slug": "high-tech-low-life-slums",
        "trope_name": "High-Tech Low-Life Slums",
        "category": "Cyberpunk & Sci-Fi",
        "narrative_role": "Atmosphere / Setting",
        "buyer_search_intent": "Neon Visual Immersion",
        "frequency_score": 90,
        "kdp_safe": 1,
        "description": "Megastructure cities where flying yachts cruise over acid-rain puddles, neon noodle stalls, back-alley organ rippers, and black-market cyber-optics.",
        "blurb_hook_example": "Fifty floors above, executive suites breathe filtered lavender air. Down on Sector 4, people barter counterfeit lungs for synthetic ramen broth.",
        "recommended_pairings": ["Sentient Rogue AI Contract", "Moral Grey Vigilante Justice", "Memory Heist / Neural Bleed"],
        "kdp_keywords": ["neon cyberpunk comic", "blade runner style graphic novel", "slum sci fi comic", "dystopian megacity manga", "cyberpunk trade paperback"]
    },

    # 6. Shonen & Martial Arts Action
    "tournament-arc-escalation": {
        "slug": "tournament-arc-escalation",
        "trope_name": "Tournament Arc Escalation",
        "category": "Shonen & Action",
        "narrative_role": "Structured Progression Engine",
        "buyer_search_intent": "High-Stakes Bracket Competition",
        "frequency_score": 94,
        "kdp_safe": 1,
        "description": "Formal single-elimination combat brackets where each round tests specialized power sets, exposes character philosophies, and forces sudden tactical awakenings.",
        "blurb_hook_example": "Round 1 was about surviving the arena. Round 2 was about proving the gods made a mistake when they seeded him as fodder.",
        "recommended_pairings": ["Pure-Hearted Rival Transformation", "Hyper-Complex Tactical Magic Systems", "Visible HUD Status Screen"],
        "kdp_keywords": ["tournament arc manga", "martial arts battle comic", "shonen battle tournament", "superpower fighting manga", "bracket tournament graphic novel"]
    },
    "hyper-complex-tactical-magic": {
        "slug": "hyper-complex-tactical-magic",
        "trope_name": "Hyper-Complex Tactical Magic Systems",
        "category": "Shonen & Action",
        "narrative_role": "Intellectual Battle Mechanics",
        "buyer_search_intent": "Strategic Combat & Hard Rules",
        "frequency_score": 92,
        "kdp_safe": 1,
        "description": "Magic systems governed by strict mathematical conditions, domain barriers, and contractual vows where understanding opponent rules is more lethal than brute force.",
        "blurb_hook_example": "'By explaining my technique, my punch gains 20% kinetic density,' he said calmly. 'Your turn to explain why you didn't dodge.'",
        "recommended_pairings": ["Tournament Arc Escalation", "Pure-Hearted Rival Transformation", "Visible HUD Status Screen"],
        "kdp_keywords": ["hard magic system manga", "jujutsu kaisen style comic", "tactical battle manga", "complex magic graphic novel", "strategic shonen comic"]
    }
}
