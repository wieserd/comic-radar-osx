"""
Comic Radar OS - Series Bible Magic & Arcane Mechanics Engine (engines/series_bible_magic_engine.py)
Module 6: Magic System & Power Constraints
- Energy Sources & Mediums (Runic, Elemental, Cybernetic, Biological)
- The 3 Iron Laws & Severe Backlash Costs
- Societal & Legal Regulations (Church, Inquisitions, Guild Licenses)
- Arcane Disciplines & Power Ceilings
All output strictly in English.
"""
import json
from typing import Dict, Any, List


FLAGSHIP_MAGIC_SYSTEM: Dict[str, Any] = {
    "system_name": "Runic Resonance & Equivalent Displacement",
    "energy_source": "Drawn through engraved runic conduits into matter (runic steel, quartz lenses, preserved monster blood). Spontaneous incantations do not exist.",
    "energy_cost": "Channeling mana draws directly upon caloric reserves and cellular vitality; extended channeling triggers systemic metabolic collapse.",
    "laws": [
        {
            "name": "Law 1: The Silver Rot (Physical Backlash)",
            "accent": "var(--neon-pink)",
            "rule": "Over-channeling mana calcifies the caster's veins into brittle silver crystal. Duke Kenneth's left arm bears early symptoms from fighting in the Great Frost War."
        },
        {
            "name": "Law 2: Irreversible Mortality (The Taboo)",
            "accent": "var(--neon-purple)",
            "rule": "Once a human soul departs the body, revival attempts yield only mindless hollow ghouls. Vivienne's reincarnation is a cosmic anomaly, not a castable spell."
        },
        {
            "name": "Law 3: Thermal & Spatial Displacement",
            "accent": "var(--neon-cyan)",
            "rule": "Creating kinetic energy or heat in one chamber immediately freezes the adjacent chamber solid. Energy cannot be summoned from nothingness."
        }
    ],
    "societal_rule": "The High Sun Orthodox holds an absolute monopoly over divine healing licenses. Unsanctioned runic arithmetic or alchemical trade is prosecuted as capital heresy.",
    "tech_synergy": "Northern military smiths combine low-tier runic heat glyphs with black-powder rifled flintlocks, creating super-heated armor-piercing ballistics that bypass conventional barriers.",
    "disciplines": [
        {
            "name": "Runic Blacksmithing & Metallurgy",
            "medium": "Deep-mined northern obsidian steel & runic chisels",
            "cost_backlash": "Severe respiratory lung rot from inhaling consecrated slag",
            "practitioner": "Northern Frontier Armory Guilds"
        },
        {
            "name": "Cellular Acceleration (The Saintess Art)",
            "medium": "High Sun clerical prayer rosary & sunlight prisms",
            "cost_backlash": "Permanently burns 3 to 6 months off the patient's biological lifespan",
            "practitioner": "Lady Aurelia & The Orthodox Priory"
        },
        {
            "name": "Permafrost Boundary Weaving",
            "medium": "Ancient runic monoliths along mountain borders",
            "cost_backlash": "Permanent hypothermic numbness in caster's extremities",
            "practitioner": "Duke Kenneth & Winter Bastion Shamans"
        },
        {
            "name": "Alchemical Nitrate Refining",
            "medium": "Volatile sulfur, charcoal, and ground monster bone",
            "cost_backlash": "High explosion risk and alchemical ocular blindness",
            "practitioner": "Vivienne's Secret Munitions Workshop"
        }
    ]
}


def synthesize_magic_system(
    title: str = "",
    tropes: List[str] = None,
    setting: str = ""
) -> Dict[str, Any]:
    """
    Synthesizes Module 6 Magic System & Power Constraints.
    All text strictly in English.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_MAGIC_SYSTEM))

    is_litrpg = any("litrpg" in str(t).lower() or "dungeon" in str(t).lower() for t in trope_list)
    is_scifi = any("cyber" in str(t).lower() or "sci-fi" in str(t).lower() for t in trope_list)

    if is_litrpg:
        return {
            "system_name": "Obelisk System Mechanics & Mana-Circuit Integration",
            "energy_source": "Atmospheric mana particles harvested through dimensional rift cores and processed via neural hunter crests.",
            "energy_cost": "Depleting mana reserves induces Mana Shock Syndrome, causing severe disorientation, sensory blindness, and cardiac arrest.",
            "laws": [
                {
                    "name": "Law 1: Level Cap Thresholds",
                    "accent": "var(--neon-cyan)",
                    "rule": "Hunters cannot force status progression without clearing milestone dungeon trials; brute-force grinding yields diminishing returns."
                },
                {
                    "name": "Law 2: Skill Slot Degradation",
                    "accent": "var(--neon-pink)",
                    "rule": "Equipping unverified black-market skill scrolls risks permanent neural burnout and loss of existing abilities."
                },
                {
                    "name": "Law 3: Dimensional Gate Timers",
                    "accent": "var(--neon-gold)",
                    "rule": "Un-cleared gates trigger catastrophic dungeon breaks exactly 168 hours after opening."
                }
            ],
            "societal_rule": "The Hunter Association regulates all skill patents. Unregistered dungeon runners operating outside guild contracts are executed as illegal rogues.",
            "tech_synergy": "Nano-composite ceramic blades infused with liquid core extract deliver elemental blade coatings.",
            "disciplines": [
                {
                    "name": "Glitch Trajectory Optimization",
                    "medium": "Modified optic HUD & twin daggers",
                    "cost_backlash": "Extreme ocular fatigue and temporal nausea",
                    "practitioner": "Alex Mercer / Zero"
                },
                {
                    "name": "Heavy Aegis Wardcraft",
                    "medium": "Ceramic shield arrays & pulse boosters",
                    "cost_backlash": "Musculoskeletal strain from absorbing kinetic shock",
                    "practitioner": "Commander Valerie Vance"
                },
                {
                    "name": "Synthetic Drone Swarming",
                    "medium": "High-frequency neural transceiver headband",
                    "cost_backlash": "Massive battery drain and electromagnetic vulnerability",
                    "practitioner": "Corporate Syndicate Inquisitors"
                }
            ]
        }
    elif is_scifi:
        return {
            "system_name": "Quantum Shunt Protocols & Cybernetic Wetware",
            "energy_source": "High-density micro-fusion cells and spinal superconducting fluid circuits.",
            "energy_cost": "Continuous overclocking elevates core body temperature past fatal thresholds (Cyber-Psychosis Thermal Shock).",
            "laws": [
                {
                    "name": "Law 1: Neural Latency Limit",
                    "accent": "var(--neon-cyan)",
                    "rule": "Human biological reflex speeds cap at 8ms without invasive spinal augmentations."
                },
                {
                    "name": "Law 2: Memory Partition Drift",
                    "accent": "var(--neon-pink)",
                    "rule": "Storing compressed corporate archives in organic wetware causes permanent childhood memory erosion."
                },
                {
                    "name": "Law 3: EMP Overdrive Sensitivity",
                    "accent": "var(--neon-gold)",
                    "rule": "High-tier cybernetics are fatally vulnerable to directional microwave interference."
                }
            ],
            "societal_rule": "Corporate licensing tiers dictate legal cyberware civilian limits. Unlicensed military cybernetics carry shoot-on-sight bounties.",
            "tech_synergy": "Direct brain-machine interfaces allow instant piloting of orbital defense craft and localized firewall spoofing.",
            "disciplines": [
                {
                    "name": "Neural Data Infiltration",
                    "medium": "Wrist-mounted fiber jack & iced shunt deck",
                    "cost_backlash": "Severe migraines and sensory feedback hemorrhaging",
                    "practitioner": "Exiled Orbital Hackers"
                },
                {
                    "name": "Sub-Dermal Ballistic Hardening",
                    "medium": "Liquid ceramic subcutaneous mesh",
                    "cost_backlash": "Joint stiffness and reduced mobility",
                    "practitioner": "Deep-Sector Enforcers"
                }
            ]
        }
    else:
        clean_name = title.split(":")[0].strip() if ":" in title else (title or "The Realm")
        return {
            "system_name": f"The Elemental Weave of {clean_name}",
            "energy_source": "Innate ancestral bloodline currents attuned to ancient ley lines.",
            "energy_cost": "Channeling magic drains physical stamina; exhaustion leaves the caster defenseless against physical weapons.",
            "laws": [
                {
                    "name": "Law 1: Conservation of Arcane Mass",
                    "accent": "var(--neon-cyan)",
                    "rule": "No matter can be summoned from nothing; all manifestations require organic or mineral catalysts."
                },
                {
                    "name": "Law 2: The Binding Oath",
                    "accent": "var(--neon-pink)",
                    "rule": "Arcane oaths sealed with blood invoke fatal internal backlash if willfully violated."
                },
                {
                    "name": "Law 3: Relic Attrition",
                    "accent": "var(--neon-gold)",
                    "rule": "Ancient artifacts degrade with every activation unless recharged at sacred focal points."
                }
            ],
            "societal_rule": "Only nobles of certified lineage may hold magical licenses. Commoners displaying innate talent are conscripted into royal labor corps.",
            "tech_synergy": "Runic warding circles engraved onto carriage wheels and fortress gates provide defense against natural disasters.",
            "disciplines": [
                {
                    "name": "Ley-Line Divination & Strategy",
                    "medium": "Astrolabe compass & starmetal lenses",
                    "cost_backlash": "Mental disorientation and temporal vertigo",
                    "practitioner": "Royal Court Astrologers"
                },
                {
                    "name": "Runeforged Bladecraft",
                    "medium": "Consecrated anvil & tempered iron",
                    "cost_backlash": "Physical fatigue and burnt hand tendons",
                    "practitioner": "Frontier Marcher Blacksmiths"
                }
            ]
        }
