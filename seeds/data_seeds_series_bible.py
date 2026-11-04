"""
Seed data definitions for the flagship reference project in Series Bible Engine.
Extracted to keep engine logic modular and strictly below file length thresholds.
All text strictly in English.
"""

from typing import List, Dict, Any

FLAGSHIP_CHARACTER_CAST: List[Dict[str, Any]] = [
    {
        "id": "char-heroine",
        "role": "PROTAGONIST • HEROINE",
        "role_type": "protagonist",
        "name": "Lady Vivienne von Valois",
        "title_age": "Age: 21 • Exiled Duchess & Reincarnated Forensic Auditor",
        "color_accent": "var(--neon-cyan)",
        "external_goal": "Secure the Northern Border, audit imperial embezzlement, and build an unassailable financial fortress before execution day.",
        "internal_wound": "Betrayed by her fiancé and birth family; trusts cold balance sheets and contractual clauses over human emotion.",
        "voice": "Icy, polite, terrifyingly articulate court cadence; quotes tax codes and logistical metrics with a tranquil smile.",
        "visual_signature": "Obsidian hair, sharp violet eyes, tailored charcoal riding coat with hidden velvet dagger sheaths."
    },
    {
        "id": "char-male-lead",
        "role": "MALE LEAD • THE COMMANDER",
        "role_type": "male_lead",
        "name": "Duke Kenneth of the North",
        "title_age": "Age: 25 • Lord Protector of the Winter Bastion (\"The Northern Monster\")",
        "color_accent": "var(--neon-gold)",
        "external_goal": "Feed his starving border garrisons and protect his legion from royal purges without starting an open civil war.",
        "internal_wound": "Slandered as a bloodthirsty brute by the pampered capital; fiercely protective of his men and weary of political deceit.",
        "voice": "Terse, blunt, low-register baritone; speaks only when necessary; disarmingly observant.",
        "visual_signature": "Broad frame, silver-streaked dark hair, faint dueling scar across jaw, wolf-fur mantle over burnished steel cuirass."
    },
    {
        "id": "char-antagonist",
        "role": "PRIMARY ANTAGONIST",
        "role_type": "antagonist",
        "name": "Crown Prince Cedric",
        "title_age": "Age: 23 • Imperial Heir & Royal Annulment Instigator",
        "color_accent": "var(--neon-pink)",
        "external_goal": "Eliminate Vivienne, absorb the northern military budget into royal coffers, and maintain total unquestioned dominion over the high council.",
        "internal_wound": "Crippling narcissism and deep-seated paranoia; terrified of being outsmarted or seen as weak by court peers.",
        "voice": "Patronizing, theatrical, righteous; constantly frames his selfish desires as 'the divine will of the gods.'",
        "visual_signature": "Gilded platinum blond curls, immaculate gold-embroidered doublet, ceremonial rapier encrusted with unearned sapphires."
    },
    {
        "id": "char-rival",
        "role": "COURT RIVAL • THE WHITE LOTUS",
        "role_type": "rival",
        "name": "Lady Aurelia Vance",
        "title_age": "Age: 19 • The \"Innocent\" Merchant Heiress & Saintess Candidate",
        "color_accent": "#f59e0b",
        "external_goal": "Ascend to Empress by orchestrating Vivienne's disgrace and leveraging merchant guild loans to subjugate the royal family.",
        "internal_wound": "Born of common merchant blood; deeply ashamed of her lineage and obsessed with achieving untouchable dynastic legitimacy.",
        "voice": "Whispered, breathy, feigning helplessness; master of implied slander and passive-aggressive court manipulation.",
        "visual_signature": "Delicate porcelain complexion, honey-golden locks, pastel silk chiffon gowns with intricate floral beadwork."
    },
    {
        "id": "char-ally",
        "role": "TACTICAL ALLY • SPYMASTER",
        "role_type": "ally",
        "name": "Rowan of the Shadow Guild",
        "title_age": "Age: 27 • Former Imperial Courier Turned Free Agent",
        "color_accent": "#10b981",
        "external_goal": "Monetize imperial intelligence, settle underground guild rivalries, and ensure Vivienne survives long enough to pay his outrageous fees.",
        "internal_wound": "Former highborn page whose entire family was purged by Prince Cedric's inquisitors; masks grief with cynical greed.",
        "voice": "Dry, sarcastic, pragmatic; delivers life-and-death espionage reports like casual weather updates.",
        "visual_signature": "Weathered leather harness, dark hooded cloak lined with hidden coin and lockpick pockets, ever-smirking green eyes."
    }
]

FLAGSHIP_WORLDBUILDING: Dict[str, Any] = {
    "peerage_succession": {
        "hierarchy": "Archduke (Imperial Bloodline) → Grand Duke (Kenneth, Sovereign Border Protector) → Marquis → Count → Baron.",
        "succession_law": "The Lex Valois Succession Code: Lineage alone is insufficient; the claimant must hold the physical Imperial Signet Ring AND formal written ratification from at least 3 Grand Duchies.",
        "strategic_opening": "Crown Prince Cedric currently controls only the pampered Capital high council and lacks Northern ratification."
    },
    "military_doctrines": {
        "legion_alpha": "The Black Wolf Legion (North): 15,000 hardened winter shock-troops, heavy halberdiers, and mountain vanguard knights loyal strictly to Kenneth.",
        "legion_beta": "The Gold-Cloak Imperial Guard (Capital): 8,000 ceremonial parade soldiers, armed with expensive imported flintlocks, corrupt command staff, low battle discipline.",
        "tactical_balance": "The capital commands superior gunpowder stockpiles and artillery, but the North possesses unbreakable morale and harsh-terrain mastery."
    },
    "ecclesiastical_creed": {
        "faith_name": "The High Sun Orthodox: Holds tax-exempt status across all provinces; controls holy clinics, charity orphanages, and grain rationing during famines.",
        "election_rite": "The Saintess Investiture: The Church selects a maiden blessed with restorative mana every decade. Aurelia is their chosen instrument to extract royal land concessions.",
        "heresy_threat": "The Heresy Inquest: Any nobleman practicing unlicensed economic auditing or non-sanctioned runic arithmetic risks inquisitorial seizure."
    },
    "geography_chokepoints": {
        "primary_pass": "The Iron River Pass: The sole navigable mountain gorge connecting the mineral-rich North to the merchant South; customs tolls provide independent liquidity.",
        "neutral_port": "The Sunken Port of Vane: Neutral free-trade harbor controlled by foreign maritime privateers, ideal for smuggling un-taxed black powder and grain.",
        "seasonal_hazard": "The Great Freeze: The mountain pass freezes solid for 4 months every winter, rendering the Northern Duchy completely self-reliant."
    },
    "territories": [
        {
            "name": "Eisenwald Imperial Capital",
            "climate": "Temperate valley, gaslit cobblestone boulevards, opulent rococo palaces",
            "capital_city": "Kaiserstadt (The Golden Bastion)",
            "dominant_faction": "Prince Cedric & Imperial High Council",
            "primary_export": "Luxury textiles, royal debt bonds, ceremonial bureaucracy",
            "defense_readiness": "High artillery wall; vulnerable to domestic grain embargo"
        },
        {
            "name": "The Northern Marches (Winter Bastion)",
            "climate": "Frigid sub-arctic taiga, obsidian mountain ranges, permafrost plains",
            "capital_city": "Kragstein Fortress",
            "dominant_faction": "Duke Kenneth & Lady Vivienne von Valois",
            "primary_export": "Iron ore, forged steel weapons, coal, runic wolf pelt",
            "defense_readiness": "Impregnable natural mountain redoubts; vulnerable to famine"
        },
        {
            "name": "Southern Maritime Riverlands",
            "climate": "Humid delta estuaries, bustling trade canals, coastal lagoons",
            "capital_city": "Port Vane",
            "dominant_faction": "Merchant Guild Consortium (Lady Aurelia)",
            "primary_export": "Imported spices, naval pitch, foreign black powder, merchant banking",
            "defense_readiness": "Privateer gunboats and mercenary crossbow companies"
        },
        {
            "name": "Eastern Breadbasket & Holy See",
            "climate": "Rolling sunlit wheat prairies, ancient monastery vineyards",
            "capital_city": "Sol-Sanctum (Holy Cathedral City)",
            "dominant_faction": "High Sun Ecclesiastical Council",
            "primary_export": "Grain, consecrated wine, medical tinctures, church indulgences",
            "defense_readiness": "Fanatical templar orders and divine warding barriers"
        }
    ]
}

FLAGSHIP_RELATIONSHIPS: List[Dict[str, Any]] = [
    {
        "pair": "Vivienne ↔ Kenneth",
        "dynamic_type": "Contractual Romance",
        "type_color": "var(--neon-cyan)",
        "public_pretense": "Exiled criminal duchess married to a savage border duke.",
        "private_reality": "Mutual respect as peer strategists; Vivienne audits his supply chains and funds his soldiers, while Kenneth shields her from assassins.",
        "betrayal_trigger": "If Kenneth secretly bargains with the Crown to spare his men at the expense of Vivienne's autonomy."
    },
    {
        "pair": "Vivienne ↔ Prince Cedric",
        "dynamic_type": "Bitter Mortal Rivalry",
        "type_color": "var(--neon-pink)",
        "public_pretense": "Gracious crown prince mercifully commuting an unhinged villainess's death sentence.",
        "private_reality": "Cedric knows she holds proof of his treason and financial embezzlement; terrified of foreign ambassadors learning the truth.",
        "betrayal_trigger": "Cedric deploying royal inquisitors across northern river borders under martial law."
    },
    {
        "pair": "Vivienne ↔ Aurelia",
        "dynamic_type": "Ideological Counterpart",
        "type_color": "#f59e0b",
        "public_pretense": "Pious merchant saintess mourning a fallen, disgraced highborn sister.",
        "private_reality": "Aurelia's piety is an extortion front backed by merchant loan syndicates; Vivienne wages financial war against her liquidity.",
        "betrayal_trigger": "Aurelia attempting to fabricate a church heresy trial against northern grain cooperatives."
    },
    {
        "pair": "Kenneth ↔ Prince Cedric",
        "dynamic_type": "Tense Feudal Standoff",
        "type_color": "var(--neon-purple)",
        "public_pretense": "Loyal frontier shield honoring the sovereign throne.",
        "private_reality": "Kenneth withholds northern iron ore while Cedric starves imperial grain subsidies to bleed the garrison.",
        "betrayal_trigger": "The Crown executing Kenneth's veteran border captains on false insubordination charges."
    },
    {
        "pair": "Vivienne ↔ Rowan",
        "dynamic_type": "Calculated Collusion",
        "type_color": "#10b981",
        "public_pretense": "Mercenary broker serving whichever client pays gold upfront.",
        "private_reality": "Rowan bets his entire underground network on Vivienne's victory because she alone respects his intelligence.",
        "betrayal_trigger": "Imperial inquisitors capturing Rowan's surviving family members in the capital."
    }
]

FLAGSHIP_POLITICAL_SYSTEM: Dict[str, Any] = {
    "contract": {
        "title": "Vivienne & Kenneth's Strategic Marriage Treaty",
        "duration": "3-Year Binding Term with Mutual Exit Right",
        "jurisdiction": "Autonomous High Marcher Treaty Law (Charter of 1422)",
        "clauses": [
            {
                "title": "Clause 1: Separate Quarters & Non-Consummation",
                "color": "var(--neon-cyan)",
                "terms": "The marriage remains strictly contractual and transactional until both parties consent in writing. Cohabitation is observed only during high court inspections."
            },
            {
                "title": "Clause 2: Financial Autonomy & Treasury Directorship",
                "color": "var(--neon-gold)",
                "terms": "Vivienne receives unilateral authority over northern domestic commerce, mining tariffs, customs posts, and grain logistics, with budget veto over troop expansions."
            },
            {
                "title": "Clause 3: Sovereign Protection & Sanctuary Guarantee",
                "color": "var(--neon-pink)",
                "terms": "Duke Kenneth commits the full martial strength of the Black Wolf Legion to resist any imperial warrant, extradition request, or church tribunal targeting Vivienne."
            },
            {
                "title": "Clause 4: Post-Term Dissolution & Capital Separation",
                "color": "#10b981",
                "terms": "Upon the 36-month expiration, Vivienne retains 40% of all newly created trade monopolies and full diplomatic immunity to depart the realm as a free sovereign."
            }
        ]
    },
    "factions": [
        {
            "name": "The Northern Coalition (The Reclaimers)",
            "leader": "Duke Kenneth & Lady Vivienne von Valois",
            "accent": "var(--neon-cyan)",
            "agenda": "Revitalize border fortifications, end imperial resource starvation, and secure sovereign self-rule.",
            "leverage": "Controls 85% of high-grade imperial iron ore, heavy blacksmithing guilds, and veteran shock-infantry.",
            "vulnerability": "Chronic winter grain deficit and dependence on southern river shipping routes."
        },
        {
            "name": "The Imperial Royalist Gold Faction",
            "leader": "Crown Prince Cedric & High Chamberlain",
            "accent": "var(--neon-pink)",
            "agenda": "Absorb regional duchy treasuries into imperial crown lands and enforce centralized authoritarian decree.",
            "leverage": "Holds the imperial mint, court judiciary, royal pardon prerogatives, and capital gunpowder artillery.",
            "vulnerability": "Impending treasury insolvency within 18 months due to corrupt speculation and lavish monuments."
        },
        {
            "name": "The Merchant Guild Syndicate (The Golden Lily)",
            "leader": "Lady Aurelia Vance & Maritime Guildmasters",
            "accent": "#f59e0b",
            "agenda": "Subjugate the indebted royal family through predatory war loans and monopolize southern deepwater ports.",
            "leverage": "Vast liquidity reserves, foreign privateer contracts, and deep control over cross-border grain stockpiles.",
            "vulnerability": "Lack of standing military forces; vulnerable to supply chain audits and targeted tax confiscation."
        }
    ]
}
