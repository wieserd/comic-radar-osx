"""
Comic Radar OS - Series Bible Synthesis Engine (engines/series_bible_engine.py)
Deep narrative synthesis for Module 1 (Concept & Narrative Core) and Module 2 (Character Bible):
- Commercial Premise & High-Concept Loglines
- Atmospheric Setting & Era Contrast
- Central Conflict (Ticking Clock & Internal Stakes)
- Thematic Pillars
- Target Demographics & Tone Corridors
- Character Bible Cast Synthesis (Protagonist, Male Lead, Antagonist, Rival, Ally)
"""
import re
import json
import random
from typing import List, Dict, Any

from seeds.data_seeds_series_bible import (
    FLAGSHIP_CHARACTER_CAST,
    FLAGSHIP_WORLDBUILDING,
    FLAGSHIP_RELATIONSHIPS,
    FLAGSHIP_POLITICAL_SYSTEM,
)


def synthesize_concept_core(
    title: str = "",
    tropes: List[str] = None,
    spark: str = "",
    format_pref: str = "manga"
) -> Dict[str, Any]:
    """
    Synthesizes a publication-ready Concept & Narrative Core dossier.
    All outputs strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    norm_tropes = [str(t).lower() for t in trope_list]
    clean_spark = (spark or "").strip()
    spark_clause = f" Driven by an unconventional twist: {clean_spark}." if clean_spark else ""

    is_villainess = any("villain" in t for t in norm_tropes)
    is_marriage = any("marriage" in t for t in norm_tropes)
    is_isekai = any(t in norm_tropes for t in ["reincarnation", "isekai", "transmigration", "second chance"])
    is_scifi = any(t in norm_tropes for t in ["cyberpunk", "mecha", "ai", "space", "alien", "dystopian"])
    is_litrpg = any(t in norm_tropes for t in ["litrpg", "dungeon", "system", "level", "progression"])

    # 1. Title Candidate
    chosen_title = title.strip()
    if not chosen_title:
        if is_villainess and is_marriage:
            chosen_title = "Rewrite the Gallows: A Reincarnated Villainess Memoir"
        elif is_litrpg:
            chosen_title = "Dungeon Sovereign: Contract of the Void"
        elif is_scifi:
            chosen_title = "Neon Protocol: Exiled Cyber-Consort"
        else:
            t1 = trope_list[0] if trope_list else "Iron"
            t2 = trope_list[1] if len(trope_list) > 1 else "Crown"
            chosen_title = f"The {t1} Accord: A {t2} Chronicle"

    # 2. Logline & Premise
    if is_villainess and is_marriage:
        logline = (
            f"Awakening on the eve of her royal execution, an exiled noblewoman weaponizes a loveless political marriage "
            f"with a feared frontier duke to dismantle the corrupt court that scripted her doom.{spark_clause}"
        )
        premise = (
            f"When she regains memories of her previous life moments before the crown prince stages her public denunciation, "
            f"she realizes she has reincarnated as the tragic villainess of an imperial court tragedy. Instead of begging for mercy "
            f"or fleeing into exile, she invokes an ancient imperial charter and proposes an immediate arranged marriage of convenience "
            f"to the reclusive 'Monster of the North'—trading her modern economic logistics and statecraft secrets for military sovereignty.\n\n"
            f"What begins as a cold, strictly professional contract becomes a high-stakes chess match against royal assassins, treacherous vassals, "
            f"and an unexpectedly observant husband who discovers that his 'wicked' bride is the most dangerous strategist in the empire.{spark_clause}"
        )
        setting = (
            "The Eisenwald Empire: A decadent Late-Rococo imperial capital rotting from debt, contrasted sharply with the frigid, "
            "militarized Northern Marches. Gaslit chandeliers, silk court dresses with hidden poison pockets, and snow-swept obsidian fortress bastions. "
            "Technology bridges pre-industrial steam logistics, black powder court flintlocks, and runic grain vaults."
        )
        conflict = (
            "External Deadline: The ailing Emperor has 365 days left before the sadistic Crown Prince ascends the throne. "
            "Vivienne must revitalize the Northern Duchy's depleted economy, seize customs chokepoints, and forge an unassailable military coalition "
            "before imperial execution squads cross the border.\n\n"
            "Internal Stakes: Vivienne must overcome her cynical conviction that every relationship is purely transactional, "
            "learning to trust a commander who has placed his life and army in her hands."
        )
        themes = [
            {
                "title": "Agency Over Destiny",
                "desc": "Refusing to accept a scripted doom; weaponizing contracts, auditing fraud, and turning systemic legal structures against the rulers who designed them."
            },
            {
                "title": "Pragmatism vs. Genuine Sincerity",
                "desc": "Real devotion cannot be decreed by royal authority or superficial chivalry; true love is forged through mutual competence, shared peril, and earned trust."
            },
            {
                "title": "The Weight of Retribution",
                "desc": "Dismantling a tyrannical regime without sacrificing the innocent subjects and soldiers caught in the crossfire."
            }
        ]
        buyer_psychology = {
            "why_it_sells": "Competency porn and mutual strategic respect directly answer reader exhaustion with passive heroines, arbitrary miscommunication loops, and helpless damsel tropes.",
            "cliche_trap": "DO NOT make the heroine lose her sharp edge after marriage or turn the feared male lead into an immediately submissive puppy; keep their dynamic as high-tension peer strategists.",
            "niche_craving": "Two brilliant adults executing high-stakes statecraft like a corporate merger, where romantic vulnerability is the final, hard-won territory."
        }
        demographics = {
            "target_demographic": "Female 18–34, Fantasy Manga, Webtoon, and Romance Graphic Novel readers",
            "tone_corridor": "Ruthless Statecraft & Slow-Burn Chemistry",
            "primary_platforms": "Vertical Webtoon Serialization, Amazon KDP Print Tankobon, Comic Shop Trade Paperbacks"
        }
    else:
        # Generalized high-concept synthesis
        t_joined = " + ".join(trope_list)
        logline = (
            f"A high-stakes commercial narrative combining {t_joined} into a fast-paced serial designed for binge reading.{spark_clause}"
        )
        premise = (
            f"Anchored in the proven emotional drivers of {t_joined}. The protagonist navigates systemic pressure and existential deadlines "
            f"by defying genre expectations and deploying strategic acumen rather than brute force.{spark_clause}\n\n"
            f"Every volume escalates the conflict, pushing the characters into difficult moral compromises that challenge their core values."
        )
        setting = (
            "A high-contrast world where established institutions clash with emerging technologies and forbidden arcane powers. "
            "Dense urban political hubs contrast with dangerous frontiers."
        )
        conflict = (
            "External Deadline: An approaching imperial deadline forces the protagonist to achieve impossible logistical goals.\n\n"
            "Internal Stakes: Balancing personal loyalty against the pragmatic survival of their faction."
        )
        themes = [
            {"title": "Competence Under Fire", "desc": "Intellectual mastery and strategic preparation triumphing over entrenched privilege."},
            {"title": "Forging Found Alliances", "desc": "Unlikely allies finding solidarity in the face of corrupt institutional power."},
            {"title": "The Price of Power", "desc": "Understanding that every victory demands a commensurate personal sacrifice."}
        ]
        buyer_psychology = {
            "why_it_sells": f"Capitalizes on reader enthusiasm for {t_joined} while avoiding outdated clichés.",
            "cliche_trap": "Avoid repetitive episodic villain-of-the-week cycles; keep macro story arcs moving forward.",
            "niche_craving": "Clear power progressions, tight dialogue pacing, and earned emotional stakes."
        }
        demographics = {
            "target_demographic": "Comic & Manga enthusiasts aged 16–35",
            "tone_corridor": "High-Stakes Dramatic Progression",
            "primary_platforms": "KDP Paperback, Digital Graphic Novel, Webtoon"
        }

    format_profiles = {
        "manga": {
            "label": "Manga Tankobon (Softcover)",
            "trim": "5\" x 7.5\" Tankobon Trim",
            "pages": "192–208 Pages",
            "price": "$12.99 – $14.99"
        },
        "webtoon": {
            "label": "Deluxe Webtoon Graphic Novel",
            "trim": "6\" x 9\" Trade Trim",
            "pages": "220–256 Pages",
            "price": "$18.99 – $21.99"
        },
        "graphic_novel": {
            "label": "Graphic Novel / Trade Paperback",
            "trim": "6.625\" x 10.25\" Standard Trim",
            "pages": "160 Pages",
            "price": "$15.99 – $17.99"
        }
    }

    return {
        "title": chosen_title,
        "slug": re.sub(r'[^a-z0-9]+', '-', chosen_title.lower()).strip('-')[:64],
        "logline": logline,
        "premise": premise,
        "setting": setting,
        "conflict": conflict,
        "themes": themes,
        "demographics": demographics,
        "buyer_psychology": buyer_psychology,
        "tropes": trope_list,
        "format_profile": format_profiles.get(format_pref, format_profiles["manga"])
    }


def synthesize_character_bible(
    title: str = "",
    tropes: List[str] = None,
    logline: str = "",
    premise: str = ""
) -> List[Dict[str, Any]]:
    """
    Synthesizes a 5-role Character Bible tailored to the series concept.
    Roles: Protagonist, Secondary Lead/Partner, Primary Antagonist, Rival/Foil, Tactical Ally.
    All text strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    norm_tropes = [str(t).lower() for t in trope_list]
    clean_title = (title or "").lower()

    # If it matches the flagship villainess/political marriage benchmark
    if "gallows" in clean_title or (any("villain" in t for t in norm_tropes) and any("marriage" in t for t in norm_tropes)):
        return [dict(c) for c in FLAGSHIP_CHARACTER_CAST]

    is_litrpg = any(t in norm_tropes for t in ["litrpg", "dungeon", "system", "level", "progression"])
    is_scifi = any(t in norm_tropes for t in ["cyberpunk", "mecha", "ai", "space", "alien", "dystopian"])

    t_hero = trope_list[0] if trope_list else "Strategic"
    t_context = trope_list[1] if len(trope_list) > 1 else "High Stakes"

    if is_litrpg:
        return [
            {
                "id": "char-protagonist",
                "role": "PROTAGONIST • SYSTEM EXPLOITER",
                "role_type": "protagonist",
                "name": "Alex Mercer / 'Zero'",
                "title_age": "Age: 24 • Reawakened F-Rank Inquisitor & Glitch Architect",
                "color_accent": "var(--neon-cyan)",
                "external_goal": "Exploit hidden dungeon mechanics to ascend the Obelisk before the World Collapse countdown hits zero.",
                "internal_wound": "Left for dead by his former guild in a catastrophic raid breach; vows never to rely on guild hierarchy again.",
                "voice": "Analytical, deadpan, fast-paced tactical breakdowns; calculates mortality percentages mid-combat.",
                "visual_signature": "Matte-black dungeon-runner vest, twin mana-stabilizer gauntlets, luminous cyan ocular HUD overlay."
            },
            {
                "id": "char-male-lead",
                "role": "SECONDARY LEAD • VETERAN COMMANDER",
                "role_type": "male_lead",
                "name": "Commander Valerie Vance",
                "title_age": "Age: 27 • Disgraced High Vanguard & Ex-Raid Leader",
                "color_accent": "var(--neon-gold)",
                "external_goal": "Expose the corporate corruption of the Hunter Association and restore honor to fallen comrades.",
                "internal_wound": "Survivor's guilt from the Red Gate massacre; carries the broken dog tags of her squad.",
                "voice": "Disciplined, direct, authoritative military cadence with deep emotional loyalty once earned.",
                "visual_signature": "Heavy composite ceramic armor with scorched heraldry, two-handed energy claymore."
            },
            {
                "id": "char-antagonist",
                "role": "PRIMARY ANTAGONIST",
                "role_type": "antagonist",
                "name": "Director Gabriel Cross",
                "title_age": "Age: 42 • CEO of Apex Consortium & High Guild Arbiter",
                "color_accent": "var(--neon-pink)",
                "external_goal": "Monopolize artificial dungeon cores to dictate global energy distribution and enforce corporate hegemony.",
                "internal_wound": "Obsessed with total biological control after surviving early rift mutations.",
                "voice": "Smooth, corporate, chillingly polite; treats mass casualties as minor administrative write-offs.",
                "visual_signature": "Tailored charcoal ballistic suit, cybernetic platinum cane housing a high-frequency blade."
            },
            {
                "id": "char-rival",
                "role": "RIVAL • THE PRODIGY",
                "role_type": "rival",
                "name": "Shin 'The Razor' Jin-Woo",
                "title_age": "Age: 20 • Number One Draft Pick & Media Darling",
                "color_accent": "#f59e0b",
                "external_goal": "Prove supremacy at every sanctioned tournament; terrified of being overshadowed by unconventional fighters.",
                "internal_wound": "Raised in elite academy isolation where second place meant complete disownment.",
                "voice": "Arrogant, showy, impatient; mocks defensive tactics until caught off guard.",
                "visual_signature": "Flashy guild-sponsored gold trim uniform, dual dual-phase daggers, pristine styled crimson hair."
            },
            {
                "id": "char-ally",
                "role": "TACTICAL ALLY • INVENTOR",
                "role_type": "ally",
                "name": "Mira Patel",
                "title_age": "Age: 22 • Black-Market Rune Engineer & Hacker",
                "color_accent": "#10b981",
                "external_goal": "Reverse-engineer forbidden dungeon artifacts to pay off family medical liens.",
                "internal_wound": "Expelled from the National Magic Institute for questioning flawed orthodoxy.",
                "voice": "Rapid-fire caffeinated banter; seamlessly mixes high-energy physics with arcane theory.",
                "visual_signature": "Over-sized welder goggles, greased tool apron bristling with diagnostic crystals and soldering pens."
            }
        ]
    elif is_scifi:
        return [
            {
                "id": "char-protagonist",
                "role": "PROTAGONIST • OPERATIVE",
                "role_type": "protagonist",
                "name": "Kira Lin",
                "title_age": "Age: 26 • Exiled Orbital Data Auditor",
                "color_accent": "var(--neon-cyan)",
                "external_goal": "Retrieve the encrypted black-box firmware that proves the orbital colony disaster was planned sabotage.",
                "internal_wound": "Blamed for the station decompression that killed her family; hyper-vigilant and insomniac.",
                "voice": "Precise, clipped, dry humor; calculates structural weaknesses in enemy arguments.",
                "visual_signature": "Reinforced carbon-fiber duster, neural shunt glow at nape of neck, customized magnetic pistol."
            },
            {
                "id": "char-male-lead",
                "role": "SECONDARY LEAD • MARSHAL",
                "role_type": "male_lead",
                "name": "Marshal Jaxson Kane",
                "title_age": "Age: 31 • Deep-Sector Fleet Enforcer",
                "color_accent": "var(--neon-gold)",
                "external_goal": "Keep the fringe colonies from erupting into open revolt while hunting rogue synthetic syndicates.",
                "internal_wound": "Forced to execute martial law orders he secretly detested; seeking moral redemption.",
                "voice": "Low gravelly baritone; says what he means without diplomatic pleasantries.",
                "visual_signature": "Heavy exo-jacket, cybernetic left forearm with plasma coils, weathered field scarf."
            },
            {
                "id": "char-antagonist",
                "role": "PRIMARY ANTAGONIST",
                "role_type": "antagonist",
                "name": "Overseer Vane",
                "title_age": "Age: 48 • Synthetic Governance Director",
                "color_accent": "var(--neon-pink)",
                "external_goal": "Purge all human discretionary authority from planetary decision algorithms.",
                "internal_wound": "Fanatical conviction that human emotional variance is the root of all existential catastrophes.",
                "voice": "Modulated, utterly unbothered, surgical cadence devoid of malice or mercy.",
                "visual_signature": "Seamless white ceramic cowl, monocular neural scanner, silent hover-drones at heel."
            },
            {
                "id": "char-rival",
                "role": "RIVAL • BOUNTY HUNTER",
                "role_type": "rival",
                "name": "Slick Ortiz",
                "title_age": "Age: 25 • Free-Lancer & Corporate Fixer",
                "color_accent": "#f59e0b",
                "external_goal": "Claim Kira's bounty alive before corporate clean-up crews can liquidate the target.",
                "internal_wound": "Massive gambling debts to orbital syndicates that threaten his younger sister.",
                "voice": "Charming, boastful, always smiling through bruised knuckles and impending doom.",
                "visual_signature": "Holographic leather bomber jacket, dual repulsor revolvers, neon visor."
            },
            {
                "id": "char-ally",
                "role": "TACTICAL ALLY • SMUGGLER",
                "role_type": "ally",
                "name": "Captain 'Doc' Zheng",
                "title_age": "Age: 40 • Scrapper Vessel Pilot & Field Medic",
                "color_accent": "#10b981",
                "external_goal": "Keep the smuggling ship flying and keep his unruly crew in one piece.",
                "internal_wound": "Stripped of his surgical license after saving rebel casualties during the border riots.",
                "voice": "World-weary, paternal, dispensing triage advice and whiskey in equal measure.",
                "visual_signature": "Thermal flight vest, surgical suture pens in sleeve pocket, crooked warm smile."
            }
        ]
    else:
        # Dynamic Archetypes for General Fantasy / Romance / Action
        clean_name = title.split(":")[0].strip() if ":" in title else title
        return [
            {
                "id": "char-protagonist",
                "role": "PROTAGONIST • THE STRATEGIST",
                "role_type": "protagonist",
                "name": f"Mastermind of {clean_name or 'the Realm'}",
                "title_age": f"Age: 22 • Prodigy of {t_hero}",
                "color_accent": "var(--neon-cyan)",
                "external_goal": f"Overturn the rigged hierarchy of {t_context} through calculated precision and unyielding resolve.",
                "internal_wound": "Betrayed by the very institutions sworn to protect them; vowed never to let emotional sentiment cloud strategic judgment.",
                "voice": "Articulate, sharp, unhurried cadence; dismantles opponents with calm logic before striking.",
                "visual_signature": "Signature tailored attire with concealed utility, keen piercing gaze, calm posture under extreme fire."
            },
            {
                "id": "char-male-lead",
                "role": "SECONDARY LEAD • THE SHIELD",
                "role_type": "male_lead",
                "name": f"Champion of {t_context}",
                "title_age": "Age: 26 • Frontier Commander & Reluctant Vanguard",
                "color_accent": "var(--neon-gold)",
                "external_goal": "Protect their people and borderlands from systemic exploitation without falling into civil war.",
                "internal_wound": "Carries the heavy burden of past tactical failures; struggles to trust words over demonstrated actions.",
                "voice": "Direct, measured, quietly formidable; commands absolute loyalty through action rather than rhetoric.",
                "visual_signature": "Sturdy battle attire bearing battle scars, imposing physical presence, vigilant protective instincts."
            },
            {
                "id": "char-antagonist",
                "role": "PRIMARY ANTAGONIST",
                "role_type": "antagonist",
                "name": f"The Shadow Regent",
                "title_age": "Age: 35 • Architect of the Corrupt Order",
                "color_accent": "var(--neon-pink)",
                "external_goal": "Consolidate absolute authority by manufacturing crises and eliminating independent thinkers.",
                "internal_wound": "Consumed by fear of vulnerability; believes power is the only true currency of existence.",
                "voice": "Silken, theatrical, condescending; hides ruthless cruelty behind institutional decree.",
                "visual_signature": "Opulent ceremonial regalia, aristocratic rings, disarming composed smile."
            },
            {
                "id": "char-rival",
                "role": "RIVAL • THE WILDCARD",
                "role_type": "rival",
                "name": f"The Ambitious Contender",
                "title_age": "Age: 21 • Rising Star & Court Operative",
                "color_accent": "#f59e0b",
                "external_goal": "Surpass the protagonist and secure dynastic elevation at any personal cost.",
                "internal_wound": "Deep feelings of illegitimacy and constant comparison to older peer prodigies.",
                "voice": "Sharp-tongued, dynamic, unpredictable; excels at psychological feints and social games.",
                "visual_signature": "Vibrant custom silks, decorative rapier, restless observant eyes."
            },
            {
                "id": "char-ally",
                "role": "TACTICAL ALLY • THE INTEL BROKER",
                "role_type": "ally",
                "name": f"The Trusted Quartermaster",
                "title_age": "Age: 28 • Master of Logistics & Covert Channels",
                "color_accent": "#10b981",
                "external_goal": "Secure independent funding and safeguard the faction's underground supply network.",
                "internal_wound": "Disillusioned former loyalist who now bets strictly on competence and verifiable contracts.",
                "voice": "Pragmatic, witty, grounded; injects levity into grave crisis briefings.",
                "visual_signature": "Practical utility gear, voluminous coat concealing ledgers, always carrying trade tokens."
            }
        ]


def synthesize_worldbuilding(
    title: str = "",
    tropes: List[str] = None,
    setting: str = ""
) -> Dict[str, Any]:
    """
    Synthesizes Module 4 Worldbuilding & Statecraft Atlas.
    Generates 4 core statecraft pillars and 4 geopolitical territories.
    All text strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_WORLDBUILDING))

    is_litrpg = any("litrpg" in str(t).lower() or "dungeon" in str(t).lower() for t in trope_list)
    is_scifi = any("cyber" in str(t).lower() or "sci-fi" in str(t).lower() for t in trope_list)

    if is_litrpg:
        return {
            "peerage_succession": {
                "hierarchy": "S-Rank Guild Master → High Raid Commander → Sanctioned Inquisitor → F-Rank Scavenger.",
                "succession_law": "The Apex Dungeon Protocol: Core authority belongs solely to whichever awaken hunter conquers the 100th floor Obelisk core.",
                "strategic_opening": "The governing corporate syndicate holds vast wealth but has stalled at floor 89."
            },
            "military_doctrines": {
                "legion_alpha": "Vanguard Strike Wing: Heavy ceramic exoskeletons, elemental suppression arrays, veteran dungeon clearers.",
                "legion_beta": "Syndicate Enforcers: Mass-produced cybernetic hunter drones programmed for domestic riot suppression.",
                "tactical_balance": "Frontline hunters possess superior combat instincts; corporate enforcers control the supply of mana potions."
            },
            "ecclesiastical_creed": {
                "faith_name": "The Cult of the First Rift: Reveres the cosmic System as a divine test for humanity's ascension.",
                "election_rite": "The High Oracle Awakening: System messages broadcast globally every solar equinox.",
                "heresy_threat": "Glitch Purges: Unregistered skill exploiters and black-market rune engineers are declared Corrupt Anomalies."
            },
            "geography_chokepoints": {
                "primary_pass": "The Grand Obelisk Trench: The central rift crater where all high-grade mana veins converge.",
                "neutral_port": "The Sub-Level Bazaar: Underground black-market hub operating outside syndicate tax surveillance.",
                "seasonal_hazard": "Mana Storm Surges: Bi-weekly atmospheric surges that temporarily disable energy shields."
            },
            "territories": [
                {
                    "name": "Central Sector (Apex Tower)",
                    "climate": "Glass-and-steel megacity towering above neon atmospheric smog",
                    "capital_city": "The Spire Core",
                    "dominant_faction": "Apex Corporation High Directorate",
                    "primary_export": "High-grade mana batteries, corporate bonds, media streams",
                    "defense_readiness": "Orbital laser satellites and automated hunter checkpoints"
                },
                {
                    "name": "The Fringe Ruins (Sector 4)",
                    "climate": "Shattered concrete ruins overgrown with bioluminescent rift moss",
                    "capital_city": "Scrapper's Haven",
                    "dominant_faction": "Independent Hunter Union",
                    "primary_export": "Salvaged monster cores, raw ore, untracked weapons",
                    "defense_readiness": "Guerrilla pit-traps and improvised barrier arrays"
                },
                {
                    "name": "The High Rift Crater",
                    "climate": "Frigid crystal tundra with violent gravitational fluctuations",
                    "capital_city": "Gate Camp Zero",
                    "dominant_faction": "Frontline Expeditionary Force",
                    "primary_export": "Ancient relic matrices and purified elixir crystals",
                    "defense_readiness": "Heavy fortress bastions anchored to bedrock"
                },
                {
                    "name": "Subterranean Aqueduct Network",
                    "climate": "Humid subterranean drainage labyrinths and fungal caverns",
                    "capital_city": "The Drip Market",
                    "dominant_faction": "The Shadow Cipher Syndicate",
                    "primary_export": "Contraband skill scrolls, forged identity chips",
                    "defense_readiness": "Flooded blast doors and acoustic sensor webs"
                }
            ]
        }
    else:
        # General High-Stakes Worldbuilding
        realm_name = title.split(":")[0].strip() if ":" in title else (title or "The Sovereign Realm")
        return {
            "peerage_succession": {
                "hierarchy": "High Sovereign → Provincial Archon → Marcher Lord → Castellan → Free Knight.",
                "succession_law": "The Founding Covenant: Legitimate claim requires both the Royal Seal and the blessing of the High Assembly.",
                "strategic_opening": "The current ruler lacks the ratification of the provincial frontier councils."
            },
            "military_doctrines": {
                "legion_alpha": "Frontier Legion: Battle-hardened vanguard shock-troops accustomed to hostile terrain.",
                "legion_beta": "Capital Household Regiments: Heavily equipped ceremonial guard stationed within capital citadels.",
                "tactical_balance": "The capital holds superior logistical equipment; the provinces hold hardened combat veterans."
            },
            "ecclesiastical_creed": {
                "faith_name": "The Sovereign Canon: The state religion enforcing ancient oaths and certifying dynastic marriages.",
                "election_rite": "The Conclave of Patriarchs: Convenes to sanctify legitimate royal succession.",
                "heresy_threat": "Edicts of Excommunication: Issued against lords who refuse crown tithes or harbor unapproved factions."
            },
            "geography_chokepoints": {
                "primary_pass": "The Sovereign Strait: The sole navigable corridor connecting northern resources to southern markets.",
                "neutral_port": "The Free Marches Haven: Autonomous trading post outside direct imperial jurisdiction.",
                "seasonal_hazard": "Seasonal Monsoon Storms: Severe weather halting long-distance transport for 3 months annually."
            },
            "territories": [
                {
                    "name": f"Capital Province of {realm_name}",
                    "climate": "Temperate plains, grand stone fortresses, bustling imperial avenues",
                    "capital_city": "The Citadel of Towers",
                    "dominant_faction": "The Imperial Sovereign Council",
                    "primary_export": "Treasury debt, royal decrees, finished luxury craftsmanship",
                    "defense_readiness": "Triple curtain stone walls and elite garrison"
                },
                {
                    "name": "The Northern Frontier Marches",
                    "climate": "High mountain passes, rugged pine forests, deep mineral valleys",
                    "capital_city": "The Iron Bulwark",
                    "dominant_faction": "Frontier Marcher Coalition",
                    "primary_export": "Refined iron, heavy stone, seasoned military conscripts",
                    "defense_readiness": "Natural mountain choke points and watchtower network"
                },
                {
                    "name": "The Coastal Maritime Basin",
                    "climate": "Warm maritime delta, sprawling harbor docks, winding canals",
                    "capital_city": "Port of the Tide",
                    "dominant_faction": "Merchant League Syndicate",
                    "primary_export": "Imported spices, naval timber, maritime commerce loans",
                    "defense_readiness": "War galleys and fortified sea-walls"
                },
                {
                    "name": "The Agrarian Heartland",
                    "climate": "Rolling fertile river valleys and sun-drenched agricultural plains",
                    "capital_city": "Granary of the Realm",
                    "dominant_faction": "The Landed Barons & Temple Brotherhood",
                    "primary_export": "Wheat, livestock, medicinal herbs, sacred relics",
                    "defense_readiness": "Militia outposts and fortified cathedral granaries"
                }
            ]
        }


def synthesize_relationships(
    title: str = "",
    tropes: List[str] = None,
    cast: List[Dict[str, Any]] = None
) -> List[Dict[str, Any]]:
    """
    Synthesizes interpersonal dynamic pairs and betrayal triggers for the active cast.
    All text strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return [dict(r) for r in FLAGSHIP_RELATIONSHIPS]

    # Dynamic generation based on cast names
    c_list = cast or []
    name_p = c_list[0].get("name", "Protagonist") if len(c_list) > 0 else "Protagonist"
    name_l = c_list[1].get("name", "Secondary Lead") if len(c_list) > 1 else "Lead Partner"
    name_a = c_list[2].get("name", "Antagonist") if len(c_list) > 2 else "Antagonist"
    name_r = c_list[3].get("name", "Rival") if len(c_list) > 3 else "Rival"
    name_al = c_list[4].get("name", "Ally") if len(c_list) > 4 else "Tactical Ally"

    return [
        {
            "pair": f"{name_p} ↔ {name_l}",
            "dynamic_type": "Strategic Co-Dependence",
            "type_color": "var(--neon-cyan)",
            "public_pretense": "Unlikely allies bound by circumstance.",
            "private_reality": "Gradually aligning tactical goals; each holds crucial resources the other requires to survive.",
            "betrayal_trigger": "If one prioritizes faction survival over individual pact commitments."
        },
        {
            "pair": f"{name_p} ↔ {name_a}",
            "dynamic_type": "Existential Zero-Sum Conflict",
            "type_color": "var(--neon-pink)",
            "public_pretense": "Legitimate authority disciplining an insurgent rogue.",
            "private_reality": "A battle for systemic survival; neither can consolidate power while the other lives.",
            "betrayal_trigger": "Direct targeted strikes against vulnerable infrastructure or hidden assets."
        },
        {
            "pair": f"{name_p} ↔ {name_r}",
            "dynamic_type": "Fierce Competitive Friction",
            "type_color": "#f59e0b",
            "public_pretense": "Professional peers vying for identical institutional advancement.",
            "private_reality": "Reluctant mutual recognition of each other's talent clouded by bitter jealousy.",
            "betrayal_trigger": "One revealing the other's secret weakness to the primary antagonist."
        },
        {
            "pair": f"{name_l} ↔ {name_a}",
            "dynamic_type": "Simmering Cold War",
            "type_color": "var(--neon-purple)",
            "public_pretense": "Formal protocol masking deep systemic hatred.",
            "private_reality": "Constant proxy skirmishes and covert economic sabotage.",
            "betrayal_trigger": "Unilateral breach of established treaty borders or sanctuary laws."
        },
        {
            "pair": f"{name_p} ↔ {name_al}",
            "dynamic_type": "Contractual Complicity",
            "type_color": "#10b981",
            "public_pretense": "Transactional contractor executing paid operational tasks.",
            "private_reality": "Deepening personal camaraderie forged through shared peril and confidential secrets.",
            "betrayal_trigger": "Compelled disclosure under coercive interrogations or family leverage."
        }
    ]


def synthesize_political_system(
    title: str = "",
    tropes: List[str] = None,
    cast: List[Dict[str, Any]] = None,
    worldbuilding: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Synthesizes Module 5 Political System, Strategic Treaties, and Court Factions.
    All text strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_POLITICAL_SYSTEM))

    is_litrpg = any("litrpg" in str(t).lower() or "dungeon" in str(t).lower() for t in trope_list)

    if is_litrpg:
        return {
            "contract": {
                "title": "Apex Raid Syndicate Mutual Defense & Loot Covenant",
                "duration": "100-Floor Obelisk Expedition Term",
                "jurisdiction": "International Hunter Association Charter",
                "clauses": [
                    {
                        "title": "Clause 1: Independent Core Distribution",
                        "color": "var(--neon-cyan)",
                        "terms": "All glitch exploit drops and unclassified boss artifacts belong 100% to the finder without corporate taxation."
                    },
                    {
                        "title": "Clause 2: Sovereign Immunity from Association Audit",
                        "color": "var(--neon-gold)",
                        "terms": "Neither party may share raid combat logs or skill analytics with external corporate syndicates."
                    },
                    {
                        "title": "Clause 3: Mutual Emergency Extraction Mandate",
                        "color": "var(--neon-pink)",
                        "terms": "In the event of a Red Gate trap, high-level escape crystals must be shared equally regardless of rank."
                    }
                ]
            },
            "factions": [
                {
                    "name": "Independent Hunter Union",
                    "leader": "Alex Mercer & Vanguard Allies",
                    "accent": "var(--neon-cyan)",
                    "agenda": "Break corporate monopoly on rift gates and ensure free equipment access for low-rank awakeners.",
                    "leverage": "Mastery of glitch mechanics and high-agility scouting.",
                    "vulnerability": "Lack of institutional funding and potion reserves."
                },
                {
                    "name": "The Apex Corporate Directorate",
                    "leader": "Director Cross",
                    "accent": "var(--neon-pink)",
                    "agenda": "Enforce mandatory contracts on all awakened citizens and patent high-tier skills.",
                    "leverage": "Controls 90% of certified dungeon gates and media broadcasting networks.",
                    "vulnerability": "Vulnerable to high-level raid failures triggering stock market crashes."
                }
            ]
        }
    else:
        # General Statecraft Synthesis
        clean_name = title.split(":")[0].strip() if ":" in title else (title or "Sovereign Realm")
        return {
            "contract": {
                "title": f"The High Treaty of {clean_name}",
                "duration": "Strategic 5-Year Feudal Accord",
                "jurisdiction": "High Sovereign Realm Law",
                "clauses": [
                    {
                        "title": "Clause 1: Mutual Sovereign Non-Aggression",
                        "color": "var(--neon-cyan)",
                        "terms": "Both signatories agree to provide mutual military deterrence against external invaders."
                    },
                    {
                        "title": "Clause 2: Trade Toll & Mineral Rights",
                        "color": "var(--neon-gold)",
                        "terms": "Exemption from domestic transport duties for all strategic raw materials."
                    },
                    {
                        "title": "Clause 3: Lineage Succession Neutrality",
                        "color": "var(--neon-pink)",
                        "terms": "Neither signatory may back unauthorized pretenders to the provincial seats."
                    }
                ]
            },
            "factions": [
                {
                    "name": "The Frontier Reform Coalition",
                    "leader": "Provincial Vanguard Council",
                    "accent": "var(--neon-cyan)",
                    "agenda": "Establish decentralized regional authority and reduce capital taxation.",
                    "leverage": "Hardened veteran troops and direct control over primary border passes.",
                    "vulnerability": "Logistical supply line delays during severe weather."
                },
                {
                    "name": "The High Capital Council",
                    "leader": "The Crown Regent & Loyalists",
                    "accent": "var(--neon-pink)",
                    "agenda": "Centralize all administrative, military, and legal authority under royal decree.",
                    "leverage": "Control over central treasury mint and official state legitimacy.",
                    "vulnerability": "Overstretched bureaucracy and rising public discontent."
                }
            ]
        }
