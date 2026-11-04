"""
Comic Radar OS - Series Bible Plot & Narrative Architecture Engine (engines/series_bible_plot_engine.py)
Supports Suite 2 (Story Architecture & Plotting) and Suite 3 (Visual Studio):
- Module 7: Master Story Structure (4-Act Kishōtenketsu & 3-Act Commercial Stakes)
- Module 8: Season-by-Season Arcs & Multi-Volume Roadmap
- Module 9: Chapter Outline & Episode Pacing
- Module 10: Romance Progression & Emotional Beats
- Module 11: Visual Direction & Panel Aesthetics
All outputs strictly in English.
"""
import json
from typing import Dict, Any, List


FLAGSHIP_STORY_STRUCTURE: Dict[str, Any] = {
    "framework": "4-Act Kishōtenketsu Commercial Manga/Webtoon Structure",
    "total_planned_chapters": 100,
    "target_volumes": 6,
    "acts": [
        {
            "act_num": "Act I",
            "phase": "Ki (Introduction & Inciting Denunciation)",
            "chapters": "Chapters 1–15",
            "title": "The Denunciation & The Northern Treaty",
            "accent": "var(--neon-cyan)",
            "inciting_incident": "Awakening on the eve of execution. Vivienne crashes the royal annulment trial with an imperial financial audit and an unchallengeable arranged marriage proposal to Duke Kenneth.",
            "status_quo_shift": "Exiled to the frostbound north; discovers Kenneth's fortress is impoverished, besieged by corruption, and Kenneth is deeply suspicious of her true motives."
        },
        {
            "act_num": "Act II",
            "phase": "Shō (Development & Frontier Reform)",
            "chapters": "Chapters 16–45",
            "title": "Logistical Warfare & Earned Trust",
            "accent": "var(--neon-purple)",
            "inciting_incident": "Midpoint Reversal: Vivienne uncovers an imperial grain embezzlement ring, solving the winter famine and winning the fierce loyalty of Kenneth's veteran captains.",
            "status_quo_shift": "First Vulnerability: Kenneth intercepts an imperial poisoner meant for Vivienne, taking a blade for her; she binds his wounds and realizes their partnership is no longer purely transactional."
        },
        {
            "act_num": "Act III",
            "phase": "Ten (The Twist & Dark Night)",
            "chapters": "Chapters 46–75",
            "title": "The Imperial Coup & Dark Night of the Soul",
            "accent": "var(--neon-pink)",
            "inciting_incident": "The Sudden Twist: Prince Cedric poisons the Emperor and declares Duke Kenneth a traitor to seize northern iron mines. Lady Aurelia deploys church inquisitors to arrest Vivienne for heresy.",
            "status_quo_shift": "Dark Night: The Northern Bastion is besieged by imperial forces; Vivienne must risk her own life to smuggle the Emperor's secret succession decree to the capital."
        },
        {
            "act_num": "Act IV",
            "phase": "Ketsu (Climax & Sovereign Resolution)",
            "chapters": "Chapters 76–100",
            "title": "The Imperial Audit & Sovereign Coronation",
            "accent": "var(--neon-gold)",
            "inciting_incident": "Grand Climax: Vivienne confronts Cedric in the Grand Cathedral during the false coronation, presenting the true succession charter backed by the Northern Legion outside the gates.",
            "status_quo_shift": "Resolution: Cedric is deposed; Kenneth and Vivienne are crowned joint sovereign rulers. The contract is burned and replaced with real vows of love."
        }
    ]
}


FLAGSHIP_SEASON_ARCS: Dict[str, Any] = {
    "total_seasons": 3,
    "seasons": [
        {
            "season_num": "Season 1",
            "volumes": "Vol 1–2 (Tankobon)",
            "chapters": "Chapters 1–30",
            "title": "Survival, The Marriage Treaty & The Winter Deficit",
            "accent": "var(--neon-cyan)",
            "core_objective": "Avoid capital execution, establish sovereign legitimacy in the Northern Marches, and audit the local economy to prove to Duke Kenneth that she is his ultimate strategic asset.",
            "cliffhanger": "Vivienne secures the Iron River customs treaty, but Kenneth receives a secret imperial summons ordering him to surrender his bride or face immediate commercial blockade."
        },
        {
            "season_num": "Season 2",
            "volumes": "Vol 3–4 (Tankobon)",
            "chapters": "Chapters 31–65",
            "title": "The Church Infiltration & The Saintess's Mask",
            "accent": "var(--neon-purple)",
            "core_objective": "Counter Saintess Aurelia's propaganda machine by exposing the fatal cellular cost of her miracles; Vivienne establishes secular clinics and wins the devotion of common subjects.",
            "cliffhanger": "The ailing Emperor lapses into a poisoned coma; Prince Cedric locks down the capital and brands the Northern Duchy in open rebellion."
        },
        {
            "season_num": "Season 3",
            "volumes": "Vol 5–6 (Tankobon)",
            "chapters": "Chapters 66–100",
            "title": "The Succession War & Sovereign Union",
            "accent": "var(--neon-gold)",
            "core_objective": "Kenneth's northern army marches on the capital while Vivienne leads the forensic legal audit inside parliament, deposing Cedric without devastating civil warfare.",
            "cliffhanger": "Grand Climax: Kenneth and Vivienne crowned co-rulers of a revitalized empire; contract officially burned and replaced with genuine wedding bands."
        }
    ]
}


def synthesize_story_structure(
    title: str = "",
    tropes: List[str] = None,
    logline: str = "",
    premise: str = ""
) -> Dict[str, Any]:
    """
    Synthesizes Module 7 Story Structure (4-Act Framework).
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_STORY_STRUCTURE))

    is_litrpg = any("litrpg" in str(t).lower() or "dungeon" in str(t).lower() for t in trope_list)

    if is_litrpg:
        return {
            "framework": "4-Act Progression Tower Structure",
            "total_planned_chapters": 120,
            "target_volumes": 6,
            "acts": [
                {
                    "act_num": "Act I",
                    "phase": "Ki (The Catastrophic Raid & Awakening)",
                    "chapters": "Chapters 1–25",
                    "title": "Betrayal in the Red Gate & Glitch Discovery",
                    "accent": "var(--neon-cyan)",
                    "inciting_incident": "Left for dead by guild superiors, the protagonist awakens a hidden exploit interface that bypasses system leveling caps.",
                    "status_quo_shift": "Escapes the sealed gate and establishes an anonymous solo persona in the lower sectors."
                },
                {
                    "act_num": "Act II",
                    "phase": "Shō (Ascension & Underground Alliance)",
                    "chapters": "Chapters 26–60",
                    "title": "Exploiting the Mid-Tier Obelisk",
                    "accent": "var(--neon-purple)",
                    "inciting_incident": "Uncovers that the corporate directorate intentionally triggers dungeon breaks to manipulate real estate values.",
                    "status_quo_shift": "Partners with a disgraced raid commander to build an independent clearing squad."
                },
                {
                    "act_num": "Act III",
                    "phase": "Ten (The Corporate Purge & Cataclysm)",
                    "chapters": "Chapters 61–95",
                    "title": "The 89th Floor Massacre & Black-Box Protocol",
                    "accent": "var(--neon-pink)",
                    "inciting_incident": "The corporate syndicate frames the protagonist's squad for a metropolitan rift rupture.",
                    "status_quo_shift": "Forced into the forbidden core zone where world collapse timers begin ticking down."
                },
                {
                    "act_num": "Act IV",
                    "phase": "Ketsu (Obelisk Conquest & World Liberation)",
                    "chapters": "Chapters 96–120",
                    "title": "Clearing Floor 100 & System Rewrite",
                    "accent": "var(--neon-gold)",
                    "inciting_incident": "Final battle against the Syndicate CEO inside the Obelisk control sanctum.",
                    "status_quo_shift": "The system artificial intelligence is unlocked; free dungeon access is restored worldwide."
                }
            ]
        }
    else:
        clean_name = title.split(":")[0].strip() if ":" in title else (title or "The Saga")
        return {
            "framework": "4-Act Epic Narrative Arc",
            "total_planned_chapters": 100,
            "target_volumes": 5,
            "acts": [
                {
                    "act_num": "Act I",
                    "phase": "Ki (Inciting Crisis & Departure)",
                    "chapters": "Chapters 1–20",
                    "title": f"The Shattered Accord of {clean_name}",
                    "accent": "var(--neon-cyan)",
                    "inciting_incident": "An institutional rupture forces the protagonist from their established life into a dangerous frontier alliance.",
                    "status_quo_shift": "Adapting to harsh frontier rules while establishing trust with cynical allies."
                },
                {
                    "act_num": "Act II",
                    "phase": "Shō (Strategic Consolidation & Rising Stakes)",
                    "chapters": "Chapters 21–55",
                    "title": "Building the Coalition",
                    "accent": "var(--neon-purple)",
                    "inciting_incident": "Securing crucial resource lines and outmaneuvering enemy vanguard forces.",
                    "status_quo_shift": "Mutual respect deepens between lead characters as personal vulnerabilities are shared."
                },
                {
                    "act_num": "Act III",
                    "phase": "Ten (The Great Betrayal & Dark Night)",
                    "chapters": "Chapters 56–80",
                    "title": "The Capital Siege & Shattered Hope",
                    "accent": "var(--neon-pink)",
                    "inciting_incident": "A trusted institution betrays the faction, leaving their defensive fortress encircled.",
                    "status_quo_shift": "The protagonist must execute an all-or-nothing gambit against overwhelming odds."
                },
                {
                    "act_num": "Act IV",
                    "phase": "Ketsu (Climax & New Order)",
                    "chapters": "Chapters 81–100",
                    "title": "The Decisive Confrontation & Restoration",
                    "accent": "var(--neon-gold)",
                    "inciting_incident": "Decisive strategic confrontation dismantling the corrupt regime.",
                    "status_quo_shift": "A lasting political and emotional union that restores balance to the realm."
                }
            ]
        }


def synthesize_season_arcs(
    title: str = "",
    tropes: List[str] = None,
    structure: Dict[str, Any] = None
) -> Dict[str, Any]:
    """
    Synthesizes Module 8 Season-by-Season / Multi-Volume Roadmap.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_SEASON_ARCS))

    clean_name = title.split(":")[0].strip() if ":" in title else (title or "The Series")
    return {
        "total_seasons": 3,
        "seasons": [
            {
                "season_num": "Season 1",
                "volumes": "Vol 1–2 (Trade Paperback)",
                "chapters": "Chapters 1–30",
                "title": f"Foundation & The First Pact of {clean_name}",
                "accent": "var(--neon-cyan)",
                "core_objective": "Establish the protagonist's survival baseline, secure initial territorial resources, and prove value to key allies.",
                "cliffhanger": "A major economic or military victory is achieved, but an urgent summons forces the lead into dangerous enemy territory."
            },
            {
                "season_num": "Season 2",
                "volumes": "Vol 3–4 (Trade Paperback)",
                "chapters": "Chapters 31–65",
                "title": "The Rising Shadow & Shadow Warfare",
                "accent": "var(--neon-purple)",
                "core_objective": "Dismantle the antagonist's regional supply monopolies and expose institutional corruption to the general populace.",
                "cliffhanger": "The sovereign head of state falls, precipitating an immediate crisis of succession and martial law."
            },
            {
                "season_num": "Season 3",
                "volumes": "Vol 5–6 (Trade Paperback)",
                "chapters": "Chapters 66–100",
                "title": "The Final Offensive & Sovereign Legacy",
                "accent": "var(--neon-gold)",
                "core_objective": "Unify the fractured provincial factions into an unstoppable coalition to resolve the core macro conflict.",
                "cliffhanger": "Grand Climax: Full resolution of political and romantic arcs, culminating in lasting structural reform."
            }
        ]
    }


FLAGSHIP_CHAPTER_OUTLINE: Dict[str, Any] = {
    "chapters": [
        {
            "num": "CH 01",
            "act_num": "Act I",
            "title": "The Annulment & The Ledger",
            "page_target": "24 Pages (Hook Issue)",
            "accent": "var(--neon-cyan)",
            "scene_goal": "Stop the royal execution sentence during Prince Cedric's public trial.",
            "scene_turn": "Vivienne produces an ancient feudal charter and Kenneth's pre-signed marriage petition, catching the entire royal court off-guard.",
            "cliffhanger": "Duke Kenneth kicks open the cathedral double doors in full battle armor to claim his bride."
        },
        {
            "num": "CH 02",
            "act_num": "Act I",
            "title": "The Carriage Negotiation",
            "page_target": "20 Pages (Dynamic Establish)",
            "accent": "var(--neon-cyan)",
            "scene_goal": "Negotiate the terms of survival inside Kenneth's carriage heading into the frozen north.",
            "scene_turn": "Kenneth demands to know why she chose a frozen fortress over death. She presents a ledger proving his officers are being starved by royal treasurers.",
            "cliffhanger": "An ambush of royal mercenaries disguised as bandits surrounds their carriage at the mountain border."
        },
        {
            "num": "CH 03",
            "act_num": "Act I",
            "title": "Blood on the Snow & Black Powder",
            "page_target": "20 Pages (Action / Competency)",
            "accent": "var(--neon-cyan)",
            "scene_goal": "Survive the mountain ambush without Kenneth's guards being wiped out.",
            "scene_turn": "Instead of cowering, Vivienne uses her flintlock and an improvised avalanche trigger to crush the enemy vanguard.",
            "cliffhanger": "Kenneth stares at his new bride in shock as she reloads her firearm with steady hands, demanding they keep moving."
        },
        {
            "num": "CH 04",
            "act_num": "Act I",
            "title": "The Obsidian Fortress",
            "page_target": "20 Pages (World Canvas)",
            "accent": "var(--neon-cyan)",
            "scene_goal": "Take residence in the Winter Bastion and confront the hostile household staff.",
            "scene_turn": "Vivienne discovers the castle grain stores are 60% empty due to local merchant price-gouging.",
            "cliffhanger": "The fortress head steward refuses Vivienne's keys; Kenneth quietly places his dagger on the table and asks Vivienne how she wants to handle it."
        },
        {
            "num": "CH 05",
            "act_num": "Act I",
            "title": "The First Audit",
            "page_target": "20 Pages (Payoff & Momentum)",
            "accent": "var(--neon-cyan)",
            "scene_goal": "Confront the corrupt local merchant guild without provoking a famine riot.",
            "scene_turn": "Vivienne reveals secret parallel ledgers from her past life memories, seizing smuggled grain shipments legally under imperial martial codes.",
            "cliffhanger": "Aurelia receives a secret dispatch in the capital reporting that Vivienne has won over the northern soldiers in less than 10 days."
        }
    ]
}


FLAGSHIP_ROMANCE_PROGRESSION: Dict[str, Any] = {
    "phases": [
        {
            "phase_num": "Phase 1 (CH 1–15)",
            "title": "Transactional Alliance & Mutual Suspicion",
            "distance": "10/10 Emotional Distance",
            "accent": "var(--text-dim)",
            "dynamic": "Cold negotiation and mutual suspicion. Both maintain rigid emotional barriers; physical contact is limited to formal diplomatic handshakes in court.",
            "catalyst": "Signing the separate quarters treaty."
        },
        {
            "phase_num": "Phase 2 (CH 16–35)",
            "title": "Tactical Respect & Competency Admiration",
            "distance": "7/10 Emotional Distance",
            "accent": "var(--neon-cyan)",
            "dynamic": "Mutual admiration of capability. Kenneth realizes Vivienne works until 2 AM to feed his soldiers; Vivienne discovers Kenneth shields her from court gossip at personal political cost.",
            "catalyst": "Vivienne solving the winter grain deficit."
        },
        {
            "phase_num": "Phase 3 (CH 36–55)",
            "title": "Shared Peril & Unintentional Intimacy",
            "distance": "4/10 Emotional Distance",
            "accent": "var(--neon-purple)",
            "dynamic": "Trapped together in a blizzard cabin after an assassination attempt. Kenneth tends to Vivienne's fever; Vivienne lets her cold aristocratic mask slip for the first time.",
            "catalyst": "Kenneth intercepting a poisoned blade meant for Vivienne."
        },
        {
            "phase_num": "Phase 4 (CH 56–80)",
            "title": "Jealousy, Fierce Protection & Denial",
            "distance": "2/10 Emotional Distance",
            "accent": "var(--neon-gold)",
            "dynamic": "Prince Cedric attempts to re-claim Vivienne; Kenneth openly threatens the crown prince in court. Both realize they would tear down the empire rather than let the other be hurt.",
            "catalyst": "Cedric attempting to void the northern marriage."
        },
        {
            "phase_num": "Phase 5 (CH 81–100)",
            "title": "Unconditional Sovereign Devotion & Parity",
            "distance": "0/10 Emotional Distance",
            "accent": "#fda4af",
            "dynamic": "Total romantic and political parity. They burn the 3-year separation contract in front of their court and rule side-by-side as true soulmates.",
            "catalyst": "The coronation and exchange of real wedding bands."
        }
    ]
}


FLAGSHIP_VISUAL_DIRECTION: Dict[str, Any] = {
    "color_palette": {
        "capital_palette": "Sickly pastel golds, faded lavenders, champagne silks, and gilded stucco—representing decadence and rotted institutional wealth.",
        "northern_palette": "Obsidian taiga blacks, frost whites, deep navy velvets, cold steel greys, and warm amber hearth lights—representing endurance and unadorned truth."
    },
    "costume_evolution": {
        "heroine_evolution": "Begins in suffocating, ornate court crinolines. Gradually sheds them for high-collared tailored riding suits with brass buttons, leather riding boots, and practical wool capes.",
        "lead_evolution": "Never seen in capital silk; wears worn heavy leather, layered wolf fur, and unpolished forged iron that shows honest battle dings."
    },
    "environments": {
        "bastion_aesthetic": "Heavy Romanesque stone vaults, roaring central hearths, map tables covered in tallow candles and iron figurines. A functional castle built for survival, not vanity.",
        "court_aesthetic": "Over-decorated rococo salons, gaslit crystal chandeliers, velvet poison pouches, suffocating court etiquette."
    },
    "panel_choreography": {
        "pacing_style": "Fast-paced vertical scroll density. Eye-tracking focuses on sharp close-ups of signatures, seal-stamps, and subtle micro-expressions rather than bloated monologues.",
        "action_contrast": "High-contrast dynamic speed lines during tactical maneuvers, contrasted with silent wide panels of snowbound northern landscapes."
    }
}


def synthesize_chapter_outline(
    title: str = "",
    tropes: List[str] = None,
    premise: str = ""
) -> Dict[str, Any]:
    """
    Synthesizes Module 9 Chapter-by-Chapter Beat Outline (Chapters 1–5 Hook Arc).
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_CHAPTER_OUTLINE))

    clean_name = title.split(":")[0].strip() if ":" in title else (title or "The Series")
    return {
        "chapters": [
            {
                "num": "CH 01",
                "act_num": "Act I",
                "title": f"The Rupture of {clean_name}",
                "page_target": "24 Pages (Hook Issue)",
                "accent": "var(--neon-cyan)",
                "scene_goal": "Establish the protagonist's impossible initial dilemma.",
                "scene_turn": "A sudden strategic choice defies genre expectations and creates a dangerous new alliance.",
                "cliffhanger": "The arrival of a formidable ally or rival changes the power balance instantly."
            },
            {
                "num": "CH 02",
                "act_num": "Act I",
                "title": "The Road to the Frontier",
                "page_target": "20 Pages (Dynamic Establish)",
                "accent": "var(--neon-cyan)",
                "scene_goal": "Establish ground rules between the lead characters.",
                "scene_turn": "Uncovering covert hostility from institutional pursuers.",
                "cliffhanger": "An ambush tests the limits of the new partnership under live fire."
            },
            {
                "num": "CH 03",
                "act_num": "Act I",
                "title": "Trial by Fire",
                "page_target": "20 Pages (Action / Competency)",
                "accent": "var(--neon-cyan)",
                "scene_goal": "Overcome the first violent confrontation with tactical acumen.",
                "scene_turn": "Deploying an unconventional ability or tool that surprises the partner.",
                "cliffhanger": "Survival secured, but revealing that the enemy has infiltrated their destination."
            },
            {
                "num": "CH 04",
                "act_num": "Act I",
                "title": "The Fortress Gates",
                "page_target": "20 Pages (World Canvas)",
                "accent": "var(--neon-cyan)",
                "scene_goal": "Infiltrate or claim the base of operations.",
                "scene_turn": "Discovering internal factional discord and missing supplies.",
                "cliffhanger": "A direct challenge from the garrison's second-in-command."
            },
            {
                "num": "CH 05",
                "act_num": "Act I",
                "title": "The First Decisive Victory",
                "page_target": "20 Pages (Payoff & Momentum)",
                "accent": "var(--neon-cyan)",
                "scene_goal": "Resolve the internal faction challenge and prove competency.",
                "scene_turn": "Executing a decisive tactical move that secures the respect of the soldiers.",
                "cliffhanger": "Word reaches the capital that the protagonist has established an unshakeable foothold."
            }
        ]
    }


def synthesize_romance_progression(
    title: str = "",
    tropes: List[str] = None
) -> Dict[str, Any]:
    """
    Synthesizes Module 10 Romance Trajectory & Slow-Burn Matrix.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_ROMANCE_PROGRESSION))

    return {
        "phases": [
            {
                "phase_num": "Phase 1 (Act I)",
                "title": "Guarded Alliance & Cold Calculation",
                "distance": "10/10 Emotional Distance",
                "accent": "var(--text-dim)",
                "dynamic": "Strictly professional cooperation. Both protect their secrets and treat the partnership as an expendable tool.",
                "catalyst": "Signing the foundational pact."
            },
            {
                "phase_num": "Phase 2 (Act II Early)",
                "title": "Tactical Respect & Earned Trust",
                "distance": "7/10 Emotional Distance",
                "accent": "var(--neon-cyan)",
                "dynamic": "Observation of mutual competence and silent support in front of adversaries.",
                "catalyst": "Overcoming the first major shared crisis."
            },
            {
                "phase_num": "Phase 3 (Act II Mid)",
                "title": "Shared Vulnerability & First Spark",
                "distance": "4/10 Emotional Distance",
                "accent": "var(--neon-purple)",
                "dynamic": "Moments of quiet honesty without masks; acknowledging that they value each other beyond utility.",
                "catalyst": "One risking physical harm to save the other."
            },
            {
                "phase_num": "Phase 4 (Act III)",
                "title": "Protective Fierceness & Unspoken Devotion",
                "distance": "2/10 Emotional Distance",
                "accent": "var(--neon-gold)",
                "dynamic": "Refusing to allow enemies to harm or separate them; emotional stakes now equal or surpass political stakes.",
                "catalyst": "External attempt to compel betrayal or dissolution."
            },
            {
                "phase_num": "Phase 5 (Act IV)",
                "title": "Total Emotional & Sovereign Parity",
                "distance": "0/10 Emotional Distance",
                "accent": "#fda4af",
                "dynamic": "Unconditional romantic bond and shared sovereign authority; enduring emotional commitment.",
                "catalyst": "Final confrontation and mutual life dedication."
            }
        ]
    }


def synthesize_visual_direction(
    title: str = "",
    tropes: List[str] = None,
    setting: str = ""
) -> Dict[str, Any]:
    """
    Synthesizes Module 11 Visual & Art Direction Bible.
    """
    trope_list = tropes or ["Villainess", "Reincarnation", "Political Marriage"]
    clean_title = (title or "").lower()

    if "gallows" in clean_title or any("villain" in str(t).lower() for t in trope_list):
        return json.loads(json.dumps(FLAGSHIP_VISUAL_DIRECTION))

    return {
        "color_palette": {
            "capital_palette": "High-contrast urban or institutional hues (sterile chrome, neon pink, or gilded gold).",
            "northern_palette": "Grounded natural frontier palette (deep obsidian, earth ochre, slate grey, steel)."
        },
        "costume_evolution": {
            "heroine_evolution": "Transitions from restrictive institutional attire to streamlined, utilitarian combat and tactical garments.",
            "lead_evolution": "Practical battle-tested gear reflecting authentic physical combat experience."
        },
        "environments": {
            "bastion_aesthetic": "Sturdy architectural fortresses designed for defense and logistical efficiency.",
            "court_aesthetic": "Decadent, performative spaces masking systemic vulnerabilities."
        },
        "panel_choreography": {
            "pacing_style": "High-impact vertical scroll paneling with emphasis on dramatic silhouette beats and eye-tracking momentum.",
            "action_contrast": "Crisp kinetic focal lines during confrontations contrasted with wide atmospheric establishers."
        }
    }
