"""
Comic Radar OS - Landmark Creators Knowledge Registry (data_seeds_creators.py)
Institutional intelligence on master comic writers, mangaka, graphic novelists, and webtoon auteurs.
Used to seed knowledge.db and power Creator Dossier intelligence cards.
"""

LANDMARK_CREATORS = {
    "akira toriyama": {
        "canonical_name": "Akira Toriyama",
        "primary_role": "⭐ Solo Auteur (Mangaka)",
        "subreddits": ["r/manga", "r/dbz", "r/Dragonballsuper"],
        "sentiment_score": "98% Upvoted (Legendary Universal Reverence)",
        "traction_badge": "Global Shonen Master",
        "discussion_velocity": "Perpetual Generational Momentum",
        "dominant_format": "Tankōbon Singles & 3-in-1 Omnibuses",
        "publisher": "Shueisha / VIZ Media",
        "sample_titles": [
            {"title": "Dragon Ball Super, Vol. 1", "asin": "1421592541", "rank": 14, "price": 9.99, "rating": 4.9, "reviews_count": 8200, "format": "Paperback"},
            {"title": "Dragon Ball Z Complete Box Set", "asin": "1974708721", "rank": 42, "price": 149.99, "rating": 4.9, "reviews_count": 4500, "format": "Box Set"},
            {"title": "Sand Land", "asin": "1591161819", "rank": 115, "price": 11.99, "rating": 4.8, "reviews_count": 1850, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Tournament Arc Escalation", "pct": 92, "desc": "Structured tier-based combat brackets that serve as high-stakes character progression engines."},
            {"trope": "Pure-Hearted Rival Transformation", "pct": 88, "desc": "Former deadly antagonists becoming permanent allies and sparring rivals through mutual respect."},
            {"trope": "Visual Power Escalation", "pct": 85, "desc": "Visually distinct physical transformations reflecting exponential power shifts without cluttering line art."}
        ],
        "character_archetypes": "Unapologetic, food-motivated prodigy paired with an aristocratic, pride-driven antihero and eccentric comic-relief inventors.",
        "kdp_keywords": ["shonen battle manga", "martial arts tournament", "ki energy powers", "dragon adventure comic", "super warrior fantasy", "manga box set", "action mangaka paperback"],
        "why_it_sells": [
            {"title": "God-Tier Visual Readability & Flow", "badge": "PANEL FLOW", "icon": "eye", "text": "Toriyama revolutionized sequential action: characters guide the reader's eye naturally from panel to panel with zero visual friction or crowded background confusion."},
            {"title": "Iconic Silhouette & Mechanical Design", "badge": "SILHOUETTE", "icon": "sparkles", "text": "Every character, hairstyle, vehicle, and transformation features a hyper-recognizable silhouette recognizable from 50 feet away."},
            {"title": "Effortless Gag & Tension Modulation", "badge": "TONE HARMONY", "icon": "smile", "text": "Balances world-ending apocalyptic dread with whimsical humor and slapstick comedy, keeping stakes high without becoming grimdark."},
            {"title": "Tiered Commercial Packaging", "badge": "UNIT ECONOMICS", "icon": "dollar-sign", "text": "From cheap $9.99 entry-point singles to high-ticket $150+ box sets, maximizing reader lifetime value across all budget tiers."}
        ],
        "praise_quotes": [
            "Nobody directs eye movement like Toriyama. You never have to stop and ask 'wait, what direction did that punch come from?' It flows like liquid animation.",
            "His character designs and vehicles have so much soul and whimsical roundness. Even the villains look instantly iconic."
        ],
        "critique_quotes": [
            "Power levels in later sagas introduced hyper-inflation where Earthling companions became totally irrelevant.",
            "Often improvised storylines week-to-week without long-term outlines, causing minor continuity quirks."
        ],
        "steal_techniques": [
            "Strip away background clutter during intense action sequences—let bold speedlines and character poses carry 100% of the movement.",
            "Design distinct character silhouettes: black out your main cast in pure black and test whether they are instantly identifiable.",
            "Integrate a comedic breather after every high-stakes battle to prevent reader fatigue."
        ],
        "vulnerability_gap": "Modern readers crave deeper psychological trauma and romance subplots, areas Toriyama deliberately avoided. An indie creator can pair Toriyama-grade kinetic combat with emotionally vulnerable modern romance."
    },
    "eiichiro oda": {
        "canonical_name": "Eiichiro Oda",
        "primary_role": "⭐ Solo Auteur (Mangaka)",
        "subreddits": ["r/manga", "r/OnePiece", "r/anime"],
        "sentiment_score": "97% Upvoted (Master Worldbuilder)",
        "traction_badge": "All-Time Bestselling Author",
        "discussion_velocity": "Unrivaled Weekly Viral Engagement",
        "dominant_format": "Tankōbon Singles & 3-in-1 Omnibuses",
        "publisher": "Shueisha / VIZ Media",
        "sample_titles": [
            {"title": "One Piece, Vol. 104", "asin": "1974738566", "rank": 22, "price": 9.99, "rating": 4.9, "reviews_count": 9200, "format": "Paperback"},
            {"title": "One Piece Box Set 1", "asin": "1421560747", "rank": 65, "price": 185.00, "rating": 4.9, "reviews_count": 6100, "format": "Box Set"}
        ],
        "tropes": [
            {"trope": "Generational Lore Seeds (Foreshadowing)", "pct": 95, "desc": "Throwaway background details that pay off 400 chapters later with devastating emotional impact."},
            {"trope": "Found Family Archipelago Quests", "pct": 92, "desc": "Each island serves as a self-contained thematic microcosm reflecting real-world sociopolitical struggles."},
            {"trope": "Heart-Wrenching Flashback Origin", "pct": 89, "desc": "Deep tragic backstory establishing impossible dreams and emotional resilience."}
        ],
        "character_archetypes": "Unstoppable idealistic dreamer captain, stoic master swordsman with tragic debts, and flamboyant eccentric underdogs.",
        "kdp_keywords": ["pirate fantasy manga", "found family adventure", "epic world building comic", "shonen devil fruit power", "grand line sea voyage", "long running manga series", "high seas anime comic"],
        "why_it_sells": [
            {"title": "Encyclopedic Long-Term Foreshadowing", "badge": "WORLD BUILDING", "icon": "compass", "text": "Oda weaves an unbroken 25-year narrative tapestry where casual gags evolve into foundational world lore."},
            {"title": "Devastating Emotional Flashbacks", "badge": "EMOTIONAL RESONANCE", "icon": "heart", "text": "Every crew member is introduced with an emotionally devastating origin arc that permanently bonds readers to their journey."},
            {"title": "Dense Visual Environmental Realism", "badge": "DENSITY", "icon": "layers", "text": "Every square centimeter of panel space is crammed with living background characters, wildlife, and architectural details."},
            {"title": "Indestructible Community Loyalty", "badge": "COMMUNITY VIRALITY", "icon": "users", "text": "Generates thousands of fan theories on Reddit and YouTube each week, creating free algorithmic marketing."}
        ],
        "praise_quotes": [
            "The world of One Piece feels actually alive. Political consequences on one island ripple across the entire planet 200 chapters later.",
            "Oda makes you cry over an inanimate sailing ship. The emotional writing is unmatched."
        ],
        "critique_quotes": [
            "Panels have become intensely crowded and text-heavy in post-timeskip arcs, making reading physically exhausting on small screens.",
            "Fake-out deaths reduce tension when characters survive clearly lethal explosions."
        ],
        "steal_techniques": [
            "Plant 3 un-explained background artifacts or historical mysteries in Chapter 1 that you only resolve in Volume 3.",
            "Write a distinct emotional tragedy for each protagonist's childhood before writing their current adventure.",
            "Structure chapters with cliffhanger reactions across multiple concurrent factions."
        ],
        "vulnerability_gap": "Extremely high barrier to entry (1000+ chapters) intimidates newcomers. Indie creators can exploit this by offering compact 3-to-5 volume contained epics."
    },
    "dav pilkey": {
        "canonical_name": "Dav Pilkey",
        "primary_role": "⭐ Solo Auteur / Cartoonist",
        "subreddits": ["r/graphicnovels", "r/parenting", "r/elementaryteachers"],
        "sentiment_score": "99% Upvoted (Beloved Children's Literacy Champion)",
        "traction_badge": "Amazon #1 Print Sales King",
        "discussion_velocity": "Perpetual Multi-Million Copy Dominance",
        "dominant_format": "Full-Color Hardcover Graphic Novel",
        "publisher": "Scholastic / Graphix",
        "sample_titles": [
            {"title": "Dog Man: The Scarlet Shedder", "asin": "1338896434", "rank": 1, "price": 14.99, "rating": 4.9, "reviews_count": 34500, "format": "Hardcover"},
            {"title": "Cat Kid Comic Club: Influencers", "asin": "1338896469", "rank": 3, "price": 12.99, "rating": 4.9, "reviews_count": 18200, "format": "Hardcover"},
            {"title": "Dog Man: Twenty Thousand Fleas Under the Sea", "asin": "1338801913", "rank": 6, "price": 14.99, "rating": 4.9, "reviews_count": 27800, "format": "Hardcover"}
        ],
        "tropes": [
            {"trope": "Whimsical Visual Slapstick & Wordplay", "pct": 96, "desc": "Non-stop sight gags, absurd animal puns, and infectious goofy kinetic physical comedy."},
            {"trope": "Flip-O-Rama Interactive Animation", "pct": 94, "desc": "Paper mechanical animation built directly into books that gives children hands-on tactile delight."},
            {"trope": "Redemption of the Misunderstood Villain", "pct": 90, "desc": "Deeply emotional arcs where grumpy antagonist cats (Petey) learn empathy, love, and parenting from innocent kittens (Li'l Petey)."}
        ],
        "character_archetypes": "Hyper-optimistic dog-headed police hero, brilliant reformed-villain feline father, and enthusiastic comic-creating frogs.",
        "kdp_keywords": ["dog man graphic novel", "dav pilkey kids book", "captain underpants full color", "cat kid comic club", "funny kids graphic novel hardcover", "early reader graphic novel"],
        "why_it_sells": [
            {"title": "Unmatched Reluctant Reader Phonics Magnet", "badge": "LITERACY", "icon": "book-open", "text": "Designed with ADHD and dyslexia-friendly typography and pacing that turns reluctant non-readers into addicted lifelong book lovers."},
            {"title": "Hands-On Flip-O-Rama Interactivity", "badge": "INNOVATION", "icon": "sparkles", "text": "Two-page flipping action scenes create physical animation delight that screens cannot replicate."},
            {"title": "Profound Emotional Empathy & Heart", "badge": "EMPATHY", "icon": "heart", "text": "Disguises touching lessons on trauma, family forgiveness, and neurodiversity beneath goofy jokes, winning over educators and parents."}
        ],
        "praise_quotes": [
            "Dav Pilkey has done more for childhood literacy than almost any human on earth this century.",
            "The father-son growth between Petey and Li'l Petey will genuinely make grown adults tear up."
        ],
        "critique_quotes": [
            "Toilet and bodily-fluid humor can occasionally test the patience of strict traditionalist teachers.",
            "Formulaic villain battle structures repeat across volumes."
        ],
        "steal_techniques": [
            "Include 'How to Draw' tutorials and DIY mini-comic guides in your book's back matter—it creates immediate creative ownership.",
            "Use large, bold, speech-bubble lettering with warm expressive character faces.",
            "Never preach to kids: teach emotional maturity through the flaws of comedy characters."
        ],
        "vulnerability_gap": "Pilkey's focus is firmly ages 6–11. Indie creators can apply his brilliant visual comedic timing and empathy to slightly older Middle Grade / Early Teen (11–15) audiences who crave more mature stakes."
    },
    "james tynion iv": {
        "canonical_name": "James Tynion IV",
        "primary_role": "✍️ Master Writer / Showrunner",
        "subreddits": ["r/comicbooks", "r/horrorcomics", "r/boomstudios"],
        "sentiment_score": "96% Upvoted (Modern Indie Horror King)",
        "traction_badge": "Multi-Eisner Winning Auteur",
        "discussion_velocity": "High Enthusiast & Substack Momentum",
        "dominant_format": "Trade Paperback & Deluxe Slipcase Hardcover",
        "publisher": "BOOM! Studios / Image Comics / Dark Horse",
        "sample_titles": [
            {"title": "Something Is Killing the Children Vol. 1", "asin": "1684155586", "rank": 21, "price": 14.99, "rating": 4.8, "reviews_count": 9400, "format": "Paperback"},
            {"title": "The Nice House on the Lake Vol. 1", "asin": "1779514343", "rank": 54, "price": 17.99, "rating": 4.8, "reviews_count": 5100, "format": "Paperback"},
            {"title": "The Department of Truth Vol. 1: The End of the World", "asin": "1534318306", "rank": 72, "price": 9.99, "rating": 4.7, "reviews_count": 4800, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Folkloric Existential Horror Systems", "pct": 95, "desc": "Secret arcane orders governing child-eating monsters that only youth can see."},
            {"trope": "Memetic Thought-Manifestation Paranoia", "pct": 92, "desc": "Belief itself rewriting physical reality: if enough people believe in a conspiracy, it becomes historical truth."},
            {"trope": "Iconic Visual Wardrobe Signature", "pct": 88, "desc": "Instantly recognizable character apparel (bandanas, tooth masks, trenchcoats) tailored for fanatical cosplay."}
        ],
        "character_archetypes": "Brutal monster hunters operating under sociopathic bureaucratic secret societies, alongside traumatized civilian survivors.",
        "kdp_keywords": ["indie horror graphic novel", "something is killing the children", "department of truth conspiracy", "nice house on the lake", "modern occult thriller comic"],
        "why_it_sells": [
            {"title": "Worldbuilding with Institutional Depth", "badge": "WORLDBUILDING", "icon": "layers", "text": "Creates secret societies with strict hierarchies, handbooks, and color-coded masks (Order of St. George) that invite immediate fan encyclopedic obsession."},
            {"title": "Modern Cultural Anxiety Tapestry", "badge": "RESONANCE", "icon": "activity", "text": "Taps into contemporary dread—conspiracy theories, institutional betrayal, internet radicalization—translating them into visceral horror."},
            {"title": "Direct Audience Substack Community (Tiny Onion)", "badge": "COMMUNITY", "icon": "mail", "text": "Bypassed corporate gatekeepers to monetize his reader base directly through exclusive newsletters and retailer partnerships."}
        ],
        "praise_quotes": [
            "Tynion is the Stephen King of modern comic books. Nobody understands dread and character attachment like him.",
            "Erica Slaughter is the best original comic protagonist created this decade."
        ],
        "critique_quotes": [
            "High volume of concurrent titles can occasionally slow release schedules across individual series.",
            "Some mystery-box setups take multiple volumes to yield core plot answers."
        ],
        "steal_techniques": [
            "Give your monster hunter a strict, bizarre rule set (e.g., 'You can only see the monster while holding something that terrified you as a child').",
            "Establish a secret society with clear visual ranks and insignias.",
            "Write cliffhanger endings that end on an eerie visual reveal rather than just physical peril."
        ],
        "vulnerability_gap": "Tynion's work is relentlessly bleak and horrifying. Indie creators can take his master-class secret society worldbuilding and apply it to lighter urban fantasy or mystery genres."
    },
    "brian k. vaughan": {
        "canonical_name": "Brian K. Vaughan",
        "primary_role": "✍️ Master Writer / Showrunner",
        "subreddits": ["r/comicbooks", "r/ImageComics", "r/SagaUnrated"],
        "sentiment_score": "97% Upvoted (The Gold Standard of Creator-Owned)",
        "traction_badge": "Multi-Eisner Winning Hall of Fame",
        "discussion_velocity": "High Evergreen Momentum",
        "dominant_format": "Trade Paperback & Hardcover Compendiums",
        "publisher": "Image Comics",
        "sample_titles": [
            {"title": "Saga, Vol. 1", "asin": "1607066017", "rank": 33, "price": 9.99, "rating": 4.8, "reviews_count": 16200, "format": "Paperback"},
            {"title": "Saga: Compendium One", "asin": "1534313460", "rank": 44, "price": 38.99, "rating": 4.9, "reviews_count": 7800, "format": "Paperback"},
            {"title": "Y: The Last Man Compendium One", "asin": "1779504534", "rank": 85, "price": 34.99, "rating": 4.9, "reviews_count": 5200, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Devastating Final-Page Cliffhangers", "pct": 98, "desc": "Every single issue concludes on an audacious visual or emotional revelation that compels immediate continuation."},
            {"trope": "Forbidden Inter-Species War Romance", "pct": 95, "desc": "Star-crossed lovers from warring cosmic civilizations striving to raise a child amidst planetary genocide."},
            {"trope": "Sudden Unvarnished Mortality", "pct": 90, "desc": "Beloved central characters dying abruptly without melodramatic monologues, mirroring the unfair fragility of real life."}
        ],
        "character_archetypes": "Exhausted young parents fighting against insurmountable galactic empires, accompanied by witty ghost babysitters and morally grey bounty hunters.",
        "kdp_keywords": ["saga graphic novel brian k vaughan", "creator owned space fantasy", "y the last man compendium", "paper girls comic", "best graphic novels for adults"],
        "why_it_sells": [
            {"title": "Unrivaled Page-Turn Mechanics", "badge": "CRAFT", "icon": "corner-down-right", "text": "Meticulously engineers his scripts so major surprises occur exclusively after physical page-turns, weaponizing reader psychology."},
            {"title": "Disarmingly Authentic Banter", "badge": "DIALOGUE", "icon": "message-circle", "text": "Characters speak with messy, profane, hilarious naturalism that makes bizarre alien species feel completely human."},
            {"title": "Universal Relatability in Fantastical Settings", "badge": "UNIVERSALITY", "icon": "heart", "text": "Disguises a deeply relatable story about parenting and marriage survival inside a violent, psychedelic space opera."}
        ],
        "praise_quotes": [
            "BKV writes the best final pages in the history of sequential storytelling. You physically cannot close a Saga trade without needing the next.",
            "Fiona Staples and Brian K. Vaughan created modern comic book perfection with Saga."
        ],
        "critique_quotes": [
            "Protracted multi-year hiatuses between volumes test reader patience and momentum.",
            "Willingness to kill off fan-favorite characters can be emotionally exhausting for sensitive readers."
        ],
        "steal_techniques": [
            "Always position your biggest emotional or visual punchline on an ODD-numbered page, forcing the reader to turn the page to see it.",
            "Ground high-concept sci-fi or fantasy in mundane, relatable human struggles: dirty diapers, mortgage stress, or marital miscommunication.",
            "Use retrospective first-person narration from a child looking back on their parents' journey."
        ],
        "vulnerability_gap": "Vaughan releases issues on sporadic, multi-year timelines. An indie team that delivers consistent, monthly or bi-monthly chapter cadences can capture readers starved for high-quality space opera during Saga hiatuses."
    },
    "junji ito": {
        "canonical_name": "Junji Ito",
        "primary_role": "⭐ Solo Auteur (Manga Horror Master)",
        "subreddits": ["r/manga", "r/junjiito", "r/horror"],
        "sentiment_score": "98% Upvoted (Global Horror Icon)",
        "traction_badge": "Master of Body Horror & Dread",
        "discussion_velocity": "Perpetual Viral Social Media Clout",
        "dominant_format": "Deluxe Embossed Hardcover",
        "publisher": "VIZ Media",
        "sample_titles": [
            {"title": "Uzumaki (Deluxe Edition)", "asin": "1421561328", "rank": 13, "price": 22.99, "rating": 4.9, "reviews_count": 28400, "format": "Hardcover"},
            {"title": "Tomie: Complete Deluxe Edition", "asin": "1421590565", "rank": 36, "price": 24.99, "rating": 4.9, "reviews_count": 14200, "format": "Hardcover"},
            {"title": "Shiver: Junji Ito Selected Stories", "asin": "1421596938", "rank": 58, "price": 17.99, "rating": 4.9, "reviews_count": 9100, "format": "Hardcover"}
        ],
        "tropes": [
            {"trope": "The Unspeakable Page-Turn Jump Scare", "pct": 98, "desc": "Atmospheric buildup leading to a full double-page splash of grotesque, detailed body horror that shocks the reader."},
            {"trope": "Geometric / Obsessive Psychological Curse", "pct": 95, "desc": "Everyday patterns (spirals, grease, hanging balloons) becoming inescapable cosmic compulsions that warp sanity."},
            {"trope": "The Inevitable Descent into Madness", "pct": 92, "desc": "Protagonists observing the slow, irreversible deterioration of their community with zero hope of heroic salvation."}
        ],
        "character_archetypes": "Rational, helpless observers watching friends and family succumb to absurd, terrifying cosmic obsessions.",
        "kdp_keywords": ["uzumaki junji ito", "japanese horror manga hardcover", "tomie manga collection", "cosmic dread graphic novel", "shiver junji ito stories"],
        "why_it_sells": [
            {"title": "The Master of the Page-Turn Reveal", "badge": "PAGE TURN", "icon": "eye", "text": "Calculates suspense with absolute mathematical precision: the reader knows something horrible is coming, but cannot resist turning the page."},
            {"title": "Dense Crosshatch Ink Mastery", "badge": "INKWORK", "icon": "feather", "text": "Painstakingly detailed crosshatch shading creates tactile organic rot and anatomical distortions that haunt the subconscious."},
            {"title": "Prestige Embossed Hardcover Strategy", "badge": "PACKAGING", "icon": "box", "text": "VIZ packaged his stories into gorgeous silver-foil and embossed hardcovers that look like prestigious art objects on coffee tables."}
        ],
        "praise_quotes": [
            "Junji Ito doesn't just scare you; he rewires your brain so you see spirals in your soup and feel genuine dread.",
            "Uzumaki is the greatest horror comic ever created in any language."
        ],
        "critique_quotes": [
            "Characters often lack deep psychological agency, acting purely as cameras through which horrors are witnessed.",
            "Short story format can result in abrupt, non-traditional endings without formal plot resolutions."
        ],
        "steal_techniques": [
            "Turn an everyday, completely innocuous object (a spiral staircase, a camera lens, grease) into a terrifying obsession.",
            "Invest in extreme, dense ink detail on your 'monster splash' pages—visual contrast makes horror impactful.",
            "Package your horror graphic novel in a sleek, elegant hardcover format to attract mainstream book collectors."
        ],
        "vulnerability_gap": "Ito writes predominantly short anthologies and vignette horror. Indie creators who combine Ito-grade visual horror with a serialized, character-driven mystery plot can unlock a massive, underserved audience."
    },
    "raina telgemeier": {
        "canonical_name": "Raina Telgemeier",
        "primary_role": "⭐ Solo Auteur / Graphic Novelist",
        "subreddits": ["r/graphicnovels", "r/yalit", "r/libraries"],
        "sentiment_score": "98% Upvoted (The Architect of the Modern YA Graphic Novel)",
        "traction_badge": "Multi-Million Copy Pioneer",
        "discussion_velocity": "Massive School & Library Evergreen",
        "dominant_format": "Full-Color Trade Paperback",
        "publisher": "Scholastic / Graphix",
        "sample_titles": [
            {"title": "Smile", "asin": "0545132061", "rank": 25, "price": 10.99, "rating": 4.8, "reviews_count": 31200, "format": "Paperback"},
            {"title": "Guts", "asin": "0545852504", "rank": 32, "price": 12.99, "rating": 4.9, "reviews_count": 24800, "format": "Paperback"},
            {"title": "Sisters", "asin": "054554060X", "rank": 40, "price": 10.99, "rating": 4.8, "reviews_count": 19500, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Unvarnished Adolescent Vulnerability", "pct": 98, "desc": "Raw, honest depictions of braces, panic attacks, physical embarrassment, and peer alienation."},
            {"trope": "De-Stigmatization of Mental Health", "pct": 94, "desc": "Exploration of therapy, childhood anxiety, and psychosomatic illness through empathetic sequential storytelling."},
            {"trope": "Sibling Friction & Reconciliation", "pct": 90, "desc": "Realistic childhood rivalry that evolves into fierce familial loyalty through shared hardship."}
        ],
        "character_archetypes": "Anxious, creative young girl navigating middle-school dental surgery, panic attacks, and shifting friendship circles.",
        "kdp_keywords": ["smile raina telgemeier", "guts graphic novel", "middle school graphic novel girls", "graphic memoir ya", "sisters raina telgemeier paperback"],
        "why_it_sells": [
            {"title": "The Graphic Memoir Goldmine", "badge": "MEMOIR", "icon": "heart", "text": "Proved that true personal vulnerability (dealing with severe dental trauma in Smile or panic attacks in Guts) resonates more deeply than fictional fantasy."},
            {"title": "Clean, Expressive Line Art & Palette", "badge": "ACCESSIBILITY", "icon": "eye", "text": "Clear, friendly cartooning with vivid expressions that communicate nuanced emotions without visual intimidation."},
            {"title": "Institutional Adoption in US Education", "badge": "INSTITUTIONAL", "icon": "check-circle", "text": "Endorsed by school psychologists and pediatricians as mandatory reading for children dealing with anxiety."}
        ],
        "praise_quotes": [
            "Raina Telgemeier proved that comics aren't just for superhero fans; she built an entire generation of young female comic readers.",
            "Guts is a masterpiece of de-stigmatizing childhood therapy and anxiety."
        ],
        "critique_quotes": [
            "Pacing and visual style are specifically calibrated for ages 8–14, meaning older teen readers sometimes age out.",
            "Extended multi-year production gaps between releases."
        ],
        "steal_techniques": [
            "Draw from your own real childhood embarrassment: the more specific and vulnerable your personal story, the more universal it feels.",
            "Keep color palettes warm, bright, and comforting to make difficult emotional themes approachable.",
            "Focus on clear facial expressions over intricate background details."
        ],
        "vulnerability_gap": "Raina Telgemeier focuses strictly on non-fiction graphic memoir. An indie creator applying her warm, empathetic character styling to cozy fantasy or magical realism can create a viral hit."
    },
    "jeff lemire": {
        "canonical_name": "Jeff Lemire",
        "primary_role": "⭐ Solo Auteur / Writer / Artist",
        "subreddits": ["r/comicbooks", "r/ImageComics", "r/blackhammer"],
        "sentiment_score": "96% Upvoted (Poetic Melancholy & Indie Genius)",
        "traction_badge": "Multi-Eisner Winning Visionary",
        "discussion_velocity": "High Enthusiast Velocity",
        "dominant_format": "Trade Paperback & Hardcover Library Editions",
        "publisher": "Image Comics / Dark Horse / DC",
        "sample_titles": [
            {"title": "Sweet Tooth Compendium", "asin": "1779510240", "rank": 55, "price": 38.99, "rating": 4.9, "reviews_count": 6400, "format": "Paperback"},
            {"title": "Black Hammer Library Edition Vol. 1", "asin": "1506711995", "rank": 89, "price": 39.99, "rating": 4.8, "reviews_count": 3200, "format": "Hardcover"},
            {"title": "Descender Vol. 1: Tin Stars", "asin": "1632154269", "rank": 94, "price": 9.99, "rating": 4.8, "reviews_count": 4800, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Rural Melancholy & Broken Families", "pct": 96, "desc": "Small-town farm landscapes, estranged fathers, and fragile bonds forged in isolation."},
            {"trope": "Subversive Deconstructed Superhero Mythos", "pct": 94, "desc": "Aging, traumatized golden-age heroes trapped in a mysterious rural purgatory (Black Hammer)."},
            {"trope": "Watercolored Expressive Isolation", "pct": 91, "desc": "Raw, emotive ink and watercolor washes that capture grief, innocence, and existential longing."}
        ],
        "character_archetypes": "Innocent animal-human hybrid children wandering post-apocalyptic wastelands, protected by gruff, traumatized father figures.",
        "kdp_keywords": ["sweet tooth graphic novel", "black hammer jeff lemire", "descender comic book", "essex county graphic novel", "indie sci fi comic paperback"],
        "why_it_sells": [
            {"title": "Raw Emotional Sincerity", "badge": "SOUL", "icon": "heart", "text": "Avoids cynical irony: writes with deep, aching earnestness about fatherhood, grief, and rural working-class loneliness."},
            {"title": "Expansive Connected Mythologies", "badge": "WORLDBUILDING", "icon": "compass", "text": "Built the Black Hammer universe into a multi-title indie empire celebrating the entire history of comic book storytelling."},
            {"title": "Mastery of Both Art and Writing", "badge": "DUAL MASTERY", "icon": "feather", "text": "Effortlessly alternates between drawing his own raw indie memoirs and writing blockbuster sci-fi scripts for elite painters like Dustin Nguyen."}
        ],
        "praise_quotes": [
            "Nobody captures the ache of human loneliness and quiet rural beauty like Jeff Lemire.",
            "Descender with Dustin Nguyen is the most visually stunning sci-fi comic ever printed."
        ],
        "critique_quotes": [
            "His personal scratchy, minimalist art style can be an acquired taste for readers accustomed to clean digital lines.",
            "Massive volume of ongoing series can cause narrative momentum to feel fragmented."
        ],
        "steal_techniques": [
            "Pair a rough, grizzled protector with an innocent, vulnerable companion: the 'Lone Wolf and Cub' dynamic never fails to move audiences.",
            "Use muted watercolor washes to convey tone, weather, and psychological states.",
            "Ground big sci-fi concepts in quiet, domestic emotional moments."
        ],
        "vulnerability_gap": "Lemire's stories are often bittersweet and melancholic. Creators who introduce more triumphant, feel-good resolutions into indie sci-fi can capture readers looking for uplifting escapism."
    },
    "gege akutami": {
        "canonical_name": "Gege Akutami",
        "primary_role": "⭐ Solo Auteur (Mangaka)",
        "subreddits": ["r/manga", "r/JuJutsuKaisen", "r/Jujutsufolk"],
        "sentiment_score": "95% Upvoted (Tactical Battle Master)",
        "traction_badge": "Modern Global Shonen Phenomenon",
        "discussion_velocity": "Extreme Viral Meme & Social Engagement",
        "dominant_format": "Tankōbon Singles & Box Sets",
        "publisher": "Shueisha / VIZ Media",
        "sample_titles": [
            {"title": "Jujutsu Kaisen, Vol. 1", "asin": "1974710025", "rank": 9, "price": 9.99, "rating": 4.9, "reviews_count": 18900, "format": "Paperback"},
            {"title": "Jujutsu Kaisen, Vol. 22", "asin": "1974743411", "rank": 17, "price": 9.99, "rating": 4.9, "reviews_count": 6800, "format": "Paperback"},
            {"title": "Jujutsu Kaisen 0", "asin": "1974720144", "rank": 30, "price": 9.99, "rating": 4.9, "reviews_count": 12400, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Hyper-Complex Tactical Magic Systems", "pct": 98, "desc": "Cursed energy physics, domain expansions, and binding vows operating like advanced mathematical chess."},
            {"trope": "Ruthless Subversion of Protagonist Armor", "pct": 96, "desc": "Main heroes face permanent disfigurement, psychological trauma, and sudden death without miraculous plot armor."},
            {"trope": "The Charismatic Overpowered Mentor", "pct": 95, "desc": "Satoru Gojo: an unbeatably powerful, arrogant yet charming mentor who completely dominates pop culture."}
        ],
        "character_archetypes": "Altruistic cursed vessel protagonist, stoic shadow shikigami summoner, and god-tier blindfolded sorcerer mentor.",
        "kdp_keywords": ["jujutsu kaisen manga", "gojo satoru comic", "shonen battle manga viz", "dark fantasy supernatural action", "curse energy battle comic"],
        "why_it_sells": [
            {"title": "Intricate Hard Magic Rules & Binding Vows", "badge": "MAGIC SYSTEM", "icon": "code", "text": "Created a magic system so rigorous that characters must verbally explain their techniques to their opponents in exchange for an algorithmic power boost."},
            {"title": "Kinetic, Film-Choreographed Action Pacing", "badge": "CHOREOGRAPHY", "icon": "zap", "text": "Action sequences read like high-budget Hong Kong martial arts cinema, focusing on momentum, physics, and spatial awareness."},
            {"title": "The Satoru Gojo Phenomenon", "badge": "CHARACTER ICON", "icon": "star", "text": "Engineered a character so overwhelmingly charismatic that his appearance alone drives millions of social media impressions and book sales."}
        ],
        "praise_quotes": [
            "JJK has the best, most complex battle choreography in modern Shonen history. Every move has a physical and magical cost.",
            "Gege isn't afraid to let his characters suffer real, irreversible consequences."
        ],
        "critique_quotes": [
            "Explanations of cursed techniques in later arcs can become so convoluted they resemble law school textbooks.",
            "Fast-paced narrative velocity can leave character emotional processing somewhat neglected."
        ],
        "steal_techniques": [
            "Give your magic system a strict cost mechanism (e.g., 'revealing your hand makes your attack 20% stronger'): it turns exposition into high-stakes combat tactics.",
            "Create one truly overpowered, charismatic mentor figure who steals every scene they are in.",
            "Never hesitate to let your protagonists lose meaningfully—true stakes create real suspense."
        ],
        "vulnerability_gap": "Akutami's late-stage storytelling is almost purely non-stop combat with little downtime for emotional relationship building. An indie creator who pairs intense tactical battles with deep character downtime will stand out."
    },
    "rachel smythe": {
        "canonical_name": "Rachel Smythe",
        "primary_role": "⭐ Solo Auteur / Digital Webtoonist",
        "subreddits": ["r/webtoons", "r/Lore_Olympus", "r/graphicnovels"],
        "sentiment_score": "95% Upvoted (Webtoon Romance Behemoth)",
        "traction_badge": "Multi-Eisner Winning Webtoon Sensation",
        "discussion_velocity": "Viral Weekly Fandom Clout",
        "dominant_format": "Full-Color Hardcover & Paperback",
        "publisher": "Random House Worlds / Del Rey",
        "sample_titles": [
            {"title": "Lore Olympus: Volume One", "asin": "0593356014", "rank": 18, "price": 19.99, "rating": 4.9, "reviews_count": 22100, "format": "Hardcover"},
            {"title": "Lore Olympus: Volume Two", "asin": "0593356049", "rank": 37, "price": 19.99, "rating": 4.9, "reviews_count": 14500, "format": "Hardcover"},
            {"title": "Lore Olympus: Volume Six", "asin": "0593599057", "rank": 62, "price": 19.99, "rating": 4.9, "reviews_count": 7800, "format": "Hardcover"}
        ],
        "tropes": [
            {"trope": "Modernized Greek Mythological Retelling", "pct": 98, "desc": "Hades and Persephone reimagined with corporate boardrooms, sports cars, smartphones, and ancient Olympian court drama."},
            {"trope": "Bold Color-Coded Emotional Silhouettes", "pct": 96, "desc": "Characters defined by striking solid neon colors (Persephone pink, Hades royal blue, Hera gold) reflecting inner psychology."},
            {"trope": "Trauma Processing & Consent Exploration", "pct": 92, "desc": "Deeply sensitive exploration of sexual assault recovery, boundary setting, and healthy emotional support."}
        ],
        "character_archetypes": "Innocent pink goddess of spring discovering her inner power, and an anxious, deeply caring blue king of the underworld.",
        "kdp_keywords": ["lore olympus graphic novel", "hades and persephone romance comic", "full color webtoon book", "greek mythology romance graphic novel", "rachel smythe lore olympus"],
        "why_it_sells": [
            {"title": "Unrivaled Digital Webtoon Serialization Funnel", "badge": "DIGITAL FUNNEL", "icon": "smartphone", "text": "Built a weekly audience of over 1.3 billion views on Webtoon, translating digital fans into New York Times #1 bestselling hardcover buyers."},
            {"title": "Vibrant, Mood-Driven Pop Art Palette", "badge": "PALETTE", "icon": "droplet", "text": "Striking watercolor and digital neon contrasts create a visual identity that is instantly recognizable across Instagram and TikTok."},
            {"title": "The Power of Romance Fandom Psychology", "badge": "ROMANCE", "icon": "heart", "text": "Tapped into the massive, intensely dedicated romance reading audience that traditional superhero comic stores historically ignored."}
        ],
        "praise_quotes": [
            "Lore Olympus proved that web romance is the modern powerhouse of the graphic novel industry.",
            "The use of color to convey mood and psychological safety is pure visual poetry."
        ],
        "critique_quotes": [
            "Panel reformatting from vertical scroll to print pages can occasionally leave large negative white spaces.",
            "Later seasons faced fan debates regarding pacing and resolution of secondary subplots."
        ],
        "steal_techniques": [
            "Reimagine public domain myths or fairy tales with modern sociopolitical psychology—it gives you instant audience recognition with zero licensing fees.",
            "Assign each main character a bold, signature thematic color that dominates their wardrobe and aura.",
            "Prioritize emotional vulnerability and healing conversations over physical conflict."
        ],
        "vulnerability_gap": "Many readers love mythological romance but prefer folklore outside Greek mythology (e.g., Celtic, Norse, Slavic, or Mesopotamian). An indie author can apply Smythe's emotional storytelling to fresh mythologies."
    },
    "rumiko takahashi": {
        "canonical_name": "Rumiko Takahashi (高橋 留美子)",
        "primary_role": "⭐ Solo Auteur (Legendary Mangaka)",
        "subreddits": ["r/manga", "r/ranma", "r/inuyasha", "r/uruseiyatsura"],
        "sentiment_score": "99% Upvoted (Generational Reverence & Eisner Hall of Fame)",
        "traction_badge": "Global Landmark Mangaka • Multi-Decade Hall of Fame",
        "discussion_velocity": "Evergreen Multi-Generational Fanbase",
        "dominant_format": "2-in-1 Collector Omnibuses & Tankōbon Singles",
        "publisher": "VIZ Media / Shogakukan",
        "sample_titles": [
            {"title": "Ranma 1/2 (2-in-1 Edition), Vol. 1", "asin": "1421565943", "rank": 48, "price": 14.99, "rating": 4.9, "reviews_count": 2100, "format": "Paperback"},
            {"title": "Inuyasha (VIZBIG Edition), Vol. 1", "asin": "1421532808", "rank": 85, "price": 19.99, "rating": 4.9, "reviews_count": 3400, "format": "Paperback"},
            {"title": "Urusei Yatsura, Vol. 1", "asin": "1974703428", "rank": 142, "price": 19.99, "rating": 4.8, "reviews_count": 920, "format": "Paperback"},
            {"title": "Maison Ikkoku Collector's Edition, Vol. 1", "asin": "1974711870", "rank": 160, "price": 24.99, "rating": 4.9, "reviews_count": 850, "format": "Paperback"}
        ],
        "tropes": [
            {"trope": "Gender-Bender Martial Arts Comedy", "pct": 96, "desc": "Cursed transformations modulating comedic chaos and romantic misunderstandings."},
            {"trope": "Enemies-to-Lovers Slow Burn", "pct": 92, "desc": "High-friction tsundere dynamics paired with mutual protective instincts."},
            {"trope": "Feudal Folklore Mythology", "pct": 89, "desc": "Japanese youkai legends interwoven with historical period adventure."}
        ],
        "character_archetypes": "Prideful martial artist with a supernatural curse, feisty tsundere fiancee, eccentric martial grandmaster, and persistent comedic rivals.",
        "kdp_keywords": ["martial arts manga", "romantic comedy manga", "90s classic manga", "rumiko takahashi omnibus", "inuyasha graphic novel", "shonen romance comic", "action comedy manga"],
        "why_it_sells": [
            {"title": "Peerless Romantic Misunderstanding Engines", "badge": "NARRATIVE ENGINE", "icon": "heart", "text": "Takahashi is the undisputed queen of romantic tension: layered coincidences, pride-driven secrets, and rival suitors create endless narrative momentum."},
            {"title": "Mastery of Comedic Martial Choreography", "badge": "ACTION DYNAMICS", "icon": "zap", "text": "Blends authentic martial arts stances with slapstick physical comedy (Anything-Goes Martial Arts), making every fight an entertaining spectacle."},
            {"title": "Generational Multi-Decade Backlist Moat", "badge": "BACKLIST REVENUE", "icon": "layers", "text": "Over 200 million copies in print globally. Readers who buy Vol. 1 have an immediate 19-volume collector omnibus pipeline to binge."},
            {"title": "Evergreen Anime Syndication Pipeline", "badge": "MULTIMEDIA FLYWHEEL", "icon": "tv", "text": "Continuous anime adaptations and remakes (Ranma 1/2 2024 reboot, Urusei Yatsura 2022) persistently drive new waves of readers to Amazon backlist editions."}
        ],
        "praise_quotes": [
            "Takahashi's comedic timing and expressive panel reactions remain the gold standard of sequential storytelling 35 years later.",
            "Her ability to write 40 volumes of romantic tension without the audience losing interest is unmatched in all of manga."
        ],
        "critique_quotes": [
            "Episodic pacing can sometimes stall overarching plot progression for dozens of chapters.",
            "Status quo resets can frustrate modern readers accustomed to rapid seasonal closure."
        ],
        "steal_techniques": [
            "Incorporate a physical transformation or comedic curse that externalizes character vulnerability.",
            "Use third-party rival suitors who actively provoke the main couple into confronting their feelings.",
            "Package serialized manga in thick 2-in-1 or 3-in-1 omnibus editions ($14.99–$19.99) to increase perceived value and customer lifetime value."
        ],
        "vulnerability_gap": "Classic 90s manga features episodic status-quo resets; modern readers reward tightly serialized, fast-advancing relationship progression. An indie creator can take Takahashi's slapstick comedic brilliance and pair it with modern serial relationship growth."
    }
}
