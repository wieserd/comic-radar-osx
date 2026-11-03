"""
Comic Radar OS - Landmark Publishers Knowledge Registry (data_seeds_publishers.py)
Institutional intelligence on dominant comic, manga, and graphic novel publishing houses.
Used to seed knowledge.db and power Publisher Dossier intelligence cards.
"""

LANDMARK_PUBLISHERS = {
    "viz media": {
        "canonical_name": "VIZ Media",
        "segment": "MANGA",
        "segment_label": "🇯🇵 Manga Powerhouses",
        "tier_badge": "Tier 1 Manga Dominator",
        "parent_company": "Hitotsubashi Group (Shueisha / Shogakukan)",
        "dominant_format": "Tankōbon Paperback & 3-in-1 Omnibuses",
        "median_price": 11.99,
        "flagship_franchises": ["Chainsaw Man", "Jujutsu Kaisen", "Demon Slayer", "One Piece", "My Hero Academia"],
        "top_creators": ["Tatsuki Fujimoto", "Gege Akutami", "Eiichiro Oda", "Koyoharu Gotouge"],
        "subreddits": ["r/manga", "r/ChainsawMan", "r/JuJutsuKaisen", "r/OnePiece", "r/comicbooks"],
        "sentiment_score": "96% Upvoted (Beloved Cultural Behemoth)",
        "discussion_velocity": "Perpetual Viral Momentum",
        "kdp_keywords": ["shonen jump manga", "action fantasy tankobon", "demon slayer box set", "manga paperback viz", "supernatural battle graphic novel"],
        "sample_titles": [
            {"title": "Chainsaw Man, Vol. 1", "asin": "1974709930", "rank": 4, "price": 9.99, "rating": 4.9, "reviews_count": 22400, "format": "Paperback"},
            {"title": "Jujutsu Kaisen, Vol. 1", "asin": "1974710025", "rank": 9, "price": 9.99, "rating": 4.9, "reviews_count": 18900, "format": "Paperback"},
            {"title": "Demon Slayer Complete Box Set", "asin": "1974725952", "rank": 26, "price": 139.99, "rating": 4.9, "reviews_count": 15400, "format": "Box Set"},
            {"title": "One Piece, Vol. 1: Romance Dawn", "asin": "1569319014", "rank": 58, "price": 9.99, "rating": 4.9, "reviews_count": 12100, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Global Shonen Jump Simulpub Funnel", "badge": "PIPELINE", "icon": "zap", "text": "Worldwide app serialization builds ferocious demand months before physical release, turning weekly free app readers into physical collector buyers."},
            {"title": "$9.99 Entry-Level Loss Leader", "badge": "PRICING", "icon": "tag", "text": "Keeps Volume 1 prices under $10 to trigger frictionless reader onboarding, subsequently capturing high-margin lifetime value on 20+ subsequent volumes."},
            {"title": "Omnibus & Deluxe Box Set Repackaging", "badge": "PACKAGING", "icon": "box", "text": "Repackages aging catalog runs into $130–$200 box sets and 3-in-1 omnibuses, dominating fourth-quarter holiday gifting revenue."},
            {"title": "Streaming Anime Algorithmic Lift", "badge": "MULTIMEDIA", "icon": "tv", "text": "Netflix and Crunchyroll anime releases trigger sudden 400%+ sales spikes on older backlist volumes with zero paid publisher ad spend."}
        ],
        "praise_quotes": [
            "VIZ's translation quality and lettering consistency on modern Shonen is unmatched in the industry.",
            "The price-to-page ratio of $9.99 for 200 pages of crisp art makes VIZ the easiest blind buy in comic stores."
        ],
        "critique_quotes": [
            "Spine logos and trim heights often shift mid-series, driving perfectionist bookshelf collectors crazy.",
            "Older out-of-print classic manga series rarely get restocked in physical print."
        ],
        "genre_distribution": [
            {"genre": "Shonen Action Battle", "pct": 52},
            {"genre": "Dark Supernatural Fantasy", "pct": 24},
            {"genre": "Sports & Drama", "pct": 14},
            {"genre": "Seinen & Cyberpunk", "pct": 10}
        ],
        "what_to_steal": [
            "Offer Volume 1 at an irresistible price floor ($9.99) with rapid 60-day follow-up volume scheduling.",
            "Serialize the opening 3 chapters online for free to build an email list before launching Amazon pre-orders.",
            "Plan box sets or 3-in-1 omnibus editions once your series reaches volume 6."
        ],
        "vulnerability_gap": "VIZ focuses strictly on proven Japanese licenses and rarely incubates original Western indie creators. Agile indie presses can capture underserved Western hybrid manga fans.",
        "counter_concept": "Launch a high-octane Cyberpunk Martial Arts manga series with $9.99 Volume 1 pricing, matching Japanese Tankōbon trim dimensions with exclusive creator commentary."
    },
    "marvel comics": {
        "canonical_name": "Marvel Comics",
        "segment": "BIG2",
        "segment_label": "🦸 Big 2 Superhero",
        "tier_badge": "Conglomerate Superhero Titan",
        "parent_company": "The Walt Disney Company",
        "dominant_format": "Paperback TPB & Massive Omnibus Hardcovers",
        "median_price": 17.99,
        "flagship_franchises": ["Spider-Man", "X-Men", "Avengers", "Daredevil", "Fantastic Four"],
        "top_creators": ["Jonathan Hickman", "Chip Zdarsky", "Donny Cates", "Stan Lee"],
        "subreddits": ["r/comicbooks", "r/Marvel", "r/Spiderman", "r/xmen"],
        "sentiment_score": "88% Upvoted (Legacy Cinematic Affinity)",
        "discussion_velocity": "High Weekly Engagement",
        "kdp_keywords": ["spider man graphic novel", "x men omnibus hardcover", "marvel comics collection", "superhero trade paperback", "avengers graphic novel"],
        "sample_titles": [
            {"title": "Spider-Man by Chip Zdarsky Omnibus", "asin": "1302952988", "rank": 38, "price": 99.99, "rating": 4.8, "reviews_count": 2800, "format": "Hardcover"},
            {"title": "House of X / Powers of X", "asin": "1302915705", "rank": 62, "price": 34.99, "rating": 4.9, "reviews_count": 6100, "format": "Paperback"},
            {"title": "Ultimate Spider-Man Vol. 1: Married With Children", "asin": "1302957297", "rank": 8, "price": 17.99, "rating": 4.9, "reviews_count": 4800, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Generational IP Cinematic Symbiosis", "badge": "CINEMATIC", "icon": "film", "text": "Decades of global film and Disney+ television exposure ensure instant character recognition across every consumer age cohort."},
            {"title": "Prestige Omnibus Collector Strategy", "badge": "COLLECTOR", "icon": "book-open", "text": "Produces heavy $100–$150 oversized omnibus editions that comic enthusiasts view as prized library art objects."},
            {"title": "Event-Driven Crossover Architecture", "badge": "EVENTS", "icon": "layers", "text": "Interconnects individual series through massive annual publishing events, compelling completionist readers to buy cross-title tie-ins."},
            {"title": "Legacy Backlist Canon Depth", "badge": "CANON", "icon": "archive", "text": "Continuous evergreen reprint catalog dating back to 1961 ensures non-stop royalty streams with zero development cost."}
        ],
        "praise_quotes": [
            "When Marvel gives a visionary writer like Hickman or Zdarsky full creative freedom, the storytelling reach is breathtaking.",
            "The oversized omnibus line has phenomenal paper stock and stunning dust jackets."
        ],
        "critique_quotes": [
            "Over-reliance on continuous issue #1 reboots and convoluted crossover continuity creates massive barriers for new readers.",
            "Trade paperbacks priced at $17.99–$24.99 for only 5 issues feel overpriced compared to 200-page manga."
        ],
        "genre_distribution": [
            {"genre": "Superhero Cosmic & Street", "pct": 68},
            {"genre": "Mutant Espionage & Sci-Fi", "pct": 20},
            {"genre": "Dark Supernatural & Horror", "pct": 12}
        ],
        "what_to_steal": [
            "Package complete 4-to-6 issue story arcs with clear 'jumping on' numbering to eliminate continuity paralysis.",
            "Release oversized hardcover editions with concept sketches and commentary for hardcore fans at premium margins ($49+)."
        ],
        "vulnerability_gap": "Continuity fatigue is rampant. Readers are exhausted by endless timeline resets and crossover requirements, creating massive demand for self-contained indie superhero universes.",
        "counter_concept": "Build a self-contained Superhero Vigilante saga that guarantees zero multiverse reboots, complete in exactly 3 trade paperback volumes."
    },
    "dc comics": {
        "canonical_name": "DC Comics",
        "segment": "BIG2",
        "segment_label": "🦸 Big 2 Superhero",
        "tier_badge": "Warner Bros. Superhero Icon",
        "parent_company": "Warner Bros. Discovery",
        "dominant_format": "Paperback TPB & DC Compact Comics",
        "median_price": 16.99,
        "flagship_franchises": ["Batman", "Superman", "Wonder Woman", "The Sandman", "Watchmen"],
        "top_creators": ["Scott Snyder", "Tom King", "Neil Gaiman", "Alan Moore", "Grant Morrison"],
        "subreddits": ["r/comicbooks", "r/DCcomics", "r/batman"],
        "sentiment_score": "89% Upvoted (Prestige Standalone Canon)",
        "discussion_velocity": "High Weekly Engagement",
        "kdp_keywords": ["batman graphic novel", "watchmen paperback", "dc compact comics 9.99", "superman trade paperback", "sandman gaiman collection"],
        "sample_titles": [
            {"title": "Batman: The Court of Owls (DC Compact Comics)", "asin": "1779527267", "rank": 11, "price": 9.99, "rating": 4.9, "reviews_count": 8900, "format": "Paperback"},
            {"title": "Watchmen (2019 Edition)", "asin": "1779501128", "rank": 45, "price": 16.99, "rating": 4.9, "reviews_count": 14200, "format": "Paperback"},
            {"title": "All-Star Superman", "asin": "1401290833", "rank": 92, "price": 19.99, "rating": 4.9, "reviews_count": 5200, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "DC Compact Comics $9.99 Disruptor", "badge": "DISRUPTOR", "icon": "tag", "text": "Shrunk flagship prestige runs down to manga-sized 5.5 x 8.5 trim at $9.99, dominating impulse purchasing at mass-market retail."},
            {"title": "Unrivaled Literary Evergreens", "badge": "EVERGREEN", "icon": "bookmark", "text": "Publishes the greatest self-contained graphic novels ever created (Watchmen, The Dark Knight Returns, Sandman) that sell relentlessly decade after decade."},
            {"title": "DC Black Label Prestige Imprint", "badge": "PRESTIGE", "icon": "award", "text": "Provides mature, out-of-continuity standalone creator projects that attract high-income adult readers without continuity baggage."}
        ],
        "praise_quotes": [
            "The DC Compact Comics initiative is the smartest thing Big 2 comics have done in twenty years: great stories at manga pricing.",
            "DC Black Label consistently produces the most visually stunning, mature prestige books on the market."
        ],
        "critique_quotes": [
            "Heavy over-reliance on Batman and Gotham-adjacent titles cannibalizes attention from the rest of the universe.",
            "Frequent creative team reshuffling disrupts series momentum."
        ],
        "genre_distribution": [
            {"genre": "Batman / Gotham Noir", "pct": 48},
            {"genre": "Superhero Mythology & Cosmic", "pct": 32},
            {"genre": "Mature Vertigo / Black Label", "pct": 20}
        ],
        "what_to_steal": [
            "Adopt the compact 5.5 x 8.5 trim size at $9.99–$11.99 to match manga reading comfort.",
            "Write evergreen standalone graphic novels that require zero prior reading."
        ],
        "vulnerability_gap": "Over-indexing on Batman creates severe reader fatigue for non-Gotham genres. Indie fantasy, sci-fi, and horror can win by catering to genre enthusiasts who feel ignored by superhero dominance.",
        "counter_concept": "Create an urban supernatural detective graphic novel blending Gotham noir aesthetics with ancient folkloric occultism, packaged in a sleek $9.99 compact trim."
    },
    "image comics": {
        "canonical_name": "Image Comics",
        "segment": "INDIE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Indie Creator-Owned Champion",
        "parent_company": "Independent (Creator-Owned Collective)",
        "dominant_format": "Trade Paperback & Deluxe Oversized Hardcover",
        "median_price": 14.99,
        "flagship_franchises": ["Saga", "Invincible", "The Walking Dead", "Monstress", "Spawn"],
        "top_creators": ["Brian K. Vaughan", "Robert Kirkman", "Todd McFarlane", "Marjorie Liu", "Ed Brubaker"],
        "subreddits": ["r/comicbooks", "r/ImageComics", "r/SagaUnrated", "r/Invincible"],
        "sentiment_score": "95% Upvoted (Beloved Indie Pioneer)",
        "discussion_velocity": "High Enthusiast Velocity",
        "kdp_keywords": ["saga graphic novel", "invincible compendium", "creator owned comic", "walking dead trade paperback", "mature sci fi fantasy graphic novel"],
        "sample_titles": [
            {"title": "Invincible Compendium One", "asin": "1607064111", "rank": 19, "price": 38.99, "rating": 4.9, "reviews_count": 14900, "format": "Paperback"},
            {"title": "Saga, Vol. 1", "asin": "1607066017", "rank": 33, "price": 9.99, "rating": 4.8, "reviews_count": 16200, "format": "Paperback"},
            {"title": "Monstress, Vol. 1: Awakening", "asin": "1632157098", "rank": 84, "price": 9.99, "rating": 4.8, "reviews_count": 4900, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "100% Creator Ownership Magnet", "badge": "TALENT MAGNET", "icon": "shield", "text": "Creators retain full copyright, merchandising, and film rights, attracting the industry's absolute top A-list writing and art talent."},
            {"title": "$9.99 Volume 1 Strategy Pioneer", "badge": "PRICING PIONEER", "icon": "dollar-sign", "text": "Invented the modern $9.99 first-volume price point to lower reader friction, driving massive follow-through on volumes 2 through 10."},
            {"title": "Massive Compendium Packaging", "badge": "COMPENDIUMS", "icon": "layers", "text": "Collects 48–50 issues into single giant 1,000-page paperbacks at $60, giving binge readers tremendous value and Amazon algorithms high price volume."}
        ],
        "praise_quotes": [
            "Image is the gold standard for creator freedom: when you read an Image title, you get the pure, uncompromised voice of the author.",
            "Their $9.99 Volume 1 trades are the greatest customer acquisition tool in publishing."
        ],
        "critique_quotes": [
            "Series frequently go on multi-year hiatuses when creators take television or film development deals.",
            "Marketing spend on unestablished non-celebrity creator books is virtually non-existent."
        ],
        "genre_distribution": [
            {"genre": "Sci-Fi Space Opera & Fantasy", "pct": 45},
            {"genre": "Crime Noir & Thriller", "pct": 25},
            {"genre": "Horror & Dark Fantasy", "pct": 20},
            {"genre": "Alternative Superhero", "pct": 10}
        ],
        "what_to_steal": [
            "Price your Volume 1 trade paperback at $9.99 without hesitation to fuel rapid review accumulation.",
            "After publishing 30–40 chapters/issues, bundle them into a giant value Compendium edition."
        ],
        "vulnerability_gap": "Image leaves marketing and audience discovery almost entirely up to creators. Indie publishers who master Amazon PPC and newsletter marketing can outperform unadvertised Image midlist titles.",
        "counter_concept": "Launch an original creator-owned Space Fantasy series with an aggressive $9.99 Volume 1 entry price and a guaranteed 6-month release schedule."
    },
    "kodansha usa": {
        "canonical_name": "Kodansha USA",
        "segment": "MANGA",
        "segment_label": "🇯🇵 Manga Powerhouses",
        "tier_badge": "Manga Prestige Major",
        "parent_company": "Kodansha Ltd. (Tokyo)",
        "dominant_format": "Tankōbon Paperback & Colossal Editions",
        "median_price": 12.99,
        "flagship_franchises": ["Attack on Titan", "Blue Lock", "Vinland Saga", "Fairy Tail", "Sailor Moon"],
        "top_creators": ["Hajime Isayama", "Makoto Yukimura", "Muneyuki Kaneshiro", "Naoko Takeuchi"],
        "subreddits": ["r/manga", "r/ShingekiNoKyojin", "r/BlueLock", "r/VinlandSaga"],
        "sentiment_score": "94% Upvoted (Dark Seinen & Sports Authority)",
        "discussion_velocity": "High Weekly Engagement",
        "kdp_keywords": ["attack on titan manga", "vinland saga deluxe hardcover", "blue lock soccer manga", "kodansha comics box set", "dark fantasy seinen manga"],
        "sample_titles": [
            {"title": "Attack on Titan, Vol. 1", "asin": "1612620248", "rank": 16, "price": 10.99, "rating": 4.9, "reviews_count": 18200, "format": "Paperback"},
            {"title": "Vinland Saga Deluxe 1 (Hardcover)", "asin": "1646519782", "rank": 29, "price": 38.99, "rating": 4.9, "reviews_count": 3100, "format": "Hardcover"},
            {"title": "Blue Lock, Vol. 1", "asin": "1646516546", "rank": 48, "price": 12.99, "rating": 4.8, "reviews_count": 4900, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Deep Seinen & Realistic Historical Roster", "badge": "CONTENT PRESTIGE", "icon": "shield", "text": "Dominates grounded, high-stakes adult manga (Vinland Saga, Attack on Titan) that captivates mature Western literature readers."},
            {"title": "Deluxe Oversized Leatherette Hardcovers", "badge": "DELUXE EDITIONS", "icon": "book", "text": "Repackages masterpieces into 3-in-1 oversized hardcover editions at $40–$55, dominating collector bookshelf displays."},
            {"title": "Sports & Psychology Hyper-Focus", "badge": "GENRE MONOPOLY", "icon": "activity", "text": "Capitalized on competitive sports psychology with Blue Lock, generating massive crossover readership from soccer gaming culture."}
        ],
        "praise_quotes": [
            "The Vinland Saga Deluxe Editions are works of physical art. Gorgeous paper, red ribbon bookmarks, and flawless translation.",
            "Kodansha takes risks on mature, philosophically deep stories that other manga houses won't touch."
        ],
        "critique_quotes": [
            "Digital K-Manga app rollout suffered from convoluted ticket/point monetization models that angered international readers.",
            "Standard paperback trim quality on initial runs can sometimes feature stiff binding."
        ],
        "genre_distribution": [
            {"genre": "Dark Fantasy & Dystopia", "pct": 42},
            {"genre": "Historical Epic & Seinen", "pct": 28},
            {"genre": "Sports & Tactical Competition", "pct": 18},
            {"genre": "Romance & Shoujo Classics", "pct": 12}
        ],
        "what_to_steal": [
            "Cater to mature genre readers with serious moral complexity and high historical or tactical research depth.",
            "Upgrade top-performing backlist series into premium hardcover omnibus editions with bonus author essays."
        ],
        "vulnerability_gap": "Kodansha's digital app pricing angered digital readers, leaving strong demand for affordable, accessible indie manga on Kindle Unlimited and direct DRM-free PDF platforms.",
        "counter_concept": "Author a gritty historical viking/gladiator comic with hyper-realistic combat and release it directly in Kindle Unlimited with an immediate high-quality paperback companion."
    },
    "dark horse comics": {
        "canonical_name": "Dark Horse Comics",
        "segment": "INDIE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Transmedia & Manga Legend",
        "parent_company": "Embracer Group",
        "dominant_format": "Deluxe Hardcover Leatherette & Trade Paperback",
        "median_price": 19.99,
        "flagship_franchises": ["Berserk", "Hellboy", "The Umbrella Academy", "Sin City", "The Witcher"],
        "top_creators": ["Kentaro Miura", "Mike Mignola", "Gerard Way", "Frank Miller"],
        "subreddits": ["r/comicbooks", "r/Berserk", "r/Mignolaverse", "r/DarkHorseComics"],
        "sentiment_score": "96% Upvoted (Collector Deluxe Benchmark)",
        "discussion_velocity": "High Evergreen Momentum",
        "kdp_keywords": ["berserk deluxe edition", "hellboy omnibus", "umbrella academy graphic novel", "dark horse manga", "deluxe leatherette hardcover"],
        "sample_titles": [
            {"title": "Berserk Deluxe Edition Vol. 1", "asin": "1506711987", "rank": 7, "price": 42.99, "rating": 4.9, "reviews_count": 21800, "format": "Hardcover"},
            {"title": "Hellboy Omnibus Volume 1: Seed of Destruction", "asin": "1506706665", "rank": 74, "price": 24.99, "rating": 4.9, "reviews_count": 6800, "format": "Paperback"},
            {"title": "Avatar: The Last Airbender - The Promise", "asin": "1595828750", "rank": 82, "price": 14.99, "rating": 4.9, "reviews_count": 5400, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "The Berserk Deluxe Hardcover Gold Standard", "badge": "BENCHMARK", "icon": "award", "text": "Invented the definitive 7x10 faux-leather oversized format at $49.99 that completely re-monetized the late Kentaro Miura's legendary dark fantasy masterpiece."},
            {"title": "The Mignolaverse Folklore Monarchy", "badge": "AESTHETIC", "icon": "feather", "text": "Built Hellboy into an evergreen multi-decade folklore empire with minimal continuity baggage and iconic heavy shadow art."},
            {"title": "Gaming & Multimedia Publishing Partner", "badge": "GAMING", "icon": "gamepad", "text": "Secured master graphic novel licenses for premier gaming franchises (The Witcher, Cyberpunk 2077, Mass Effect), converting gamers into comic buyers."}
        ],
        "praise_quotes": [
            "The Berserk Deluxe Editions are the single greatest physical manga release in history. Uncompromising quality.",
            "Mike Mignola's Hellboy is the pinnacle of atmospheric visual storytelling and indie licensing longevity."
        ],
        "critique_quotes": [
            "Ownership changes under Embracer Group created concerns regarding long-term publishing stability and staff cuts.",
            "Original non-licensed creator-owned titles struggle to get shelf space alongside massive Berserk and gaming releases."
        ],
        "genre_distribution": [
            {"genre": "Grimdark Fantasy & Horror Manga", "pct": 46},
            {"genre": "Occult Folklore & Supernatural Noir", "pct": 28},
            {"genre": "Video Game & Transmedia Adaptations", "pct": 26}
        ],
        "what_to_steal": [
            "Invest in heavy, premium black leatherette foil-stamped hardcovers for your flagship series—readers will pay $45+ happily.",
            "Develop stories around rich mythological and occult folklore; it creates an immediate sense of timeless literary authority."
        ],
        "vulnerability_gap": "Dark Horse is heavily dependent on Berserk and established legacy licenses. There is a wide-open gap for new dark fantasy comic worlds with fresh blood and modern pacing.",
        "counter_concept": "Author a Dark Gothic Fantasy Graphic Novel featuring monster hunting and occult alchemy, packaged in an oversized deluxe black-and-gold aesthetic."
    },
    "scholastic graphix": {
        "canonical_name": "Scholastic / Graphix",
        "segment": "YA_GRAPHIC_NOVEL",
        "segment_label": "📚 Middle Grade & YA Titans",
        "tier_badge": "US #1 Print Volume Titan",
        "parent_company": "Scholastic Inc.",
        "dominant_format": "Full-Color Trade Paperback & Reinforced Library Binding",
        "median_price": 12.99,
        "flagship_franchises": ["Dog Man", "Cat Kid Comic Club", "Captain Underpants", "Heartstopper", "Amulet"],
        "top_creators": ["Dav Pilkey", "Raina Telgemeier", "Alice Oseman", "Kazu Kibuishi", "Jeff Smith"],
        "subreddits": ["r/graphicnovels", "r/parenting", "r/elementaryteachers"],
        "sentiment_score": "98% Upvoted (Universal Family & Classroom Monopoly)",
        "discussion_velocity": "Massive School Book Fair & Retail Volume",
        "kdp_keywords": ["dog man graphic novel", "dav pilkey book", "middle grade graphic novel", "kids comic book full color", "cat kid comic club"],
        "sample_titles": [
            {"title": "Dog Man: The Scarlet Shedder", "asin": "1338896434", "rank": 1, "price": 14.99, "rating": 4.9, "reviews_count": 34500, "format": "Hardcover"},
            {"title": "Cat Kid Comic Club: Influencers", "asin": "1338896469", "rank": 3, "price": 12.99, "rating": 4.9, "reviews_count": 18200, "format": "Hardcover"},
            {"title": "Amulet Vol. 9: Waverider", "asin": "0545852504", "rank": 12, "price": 14.99, "rating": 4.9, "reviews_count": 8900, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "School Book Fair Distribution Pipeline", "badge": "PIPELINE", "icon": "truck", "text": "Direct physical access to 35+ million US schoolchildren through Scholastic Book Fairs and monthly classroom flyer programs."},
            {"title": "Reluctant Reader Phonics Funnel", "badge": "LITERACY", "icon": "book-open", "text": "Books designed specifically to turn 'reluctant readers' into voracious comic consumers through approachable art, large fonts, and interactive Flip-O-Ramas."},
            {"title": "Parental & Educator Trust Moat", "badge": "TRUST", "icon": "check-circle", "text": "Unmatched institutional credibility ensures parents and librarians buy multiple copies without price friction."}
        ],
        "praise_quotes": [
            "Graphix single-handedly saved print publishing for an entire generation of kids who would otherwise only look at screens.",
            "Dav Pilkey's emotional empathy for neurodivergent and struggling kids is genuine and heartwarming."
        ],
        "critique_quotes": [
            "High production quality standards mean release cadences between books can stretch up to 18–24 months.",
            "Focus is strictly Middle Grade/Early YA, leaving older teen readers to migrate elsewhere."
        ],
        "genre_distribution": [
            {"genre": "Humor & Middle-Grade Slapstick", "pct": 55},
            {"genre": "Fantasy Adventure & Worldbuilding", "pct": 25},
            {"genre": "Social-Emotional Graphic Memoirs", "pct": 20}
        ],
        "what_to_steal": [
            "Include interactive elements (drawing tutorials, mini-games, flip-books) in your physical back matter to build fanatical reader attachment.",
            "Keep panel counts under 4 per page with bright primary color palettes to maximize reading velocity."
        ],
        "vulnerability_gap": "Independent creators rarely compete in Middle Grade because they underestimate the format. A high-humor, beautifully colored indie kids' graphic novel can capture enormous passive Amazon KDP royalties.",
        "counter_concept": "Create a hilarious animal-detective graphic novel for ages 7–12 with full-color illustrations, step-by-step drawing guides, and accessible $11.99 paperback pricing."
    },
    "boom! studios": {
        "canonical_name": "BOOM! Studios",
        "segment": "INDIE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Modern Indie Trailblazer",
        "parent_company": "Independent (Random House Distribution)",
        "dominant_format": "Trade Paperback & Slipcase Deluxe Hardcover",
        "median_price": 16.99,
        "flagship_franchises": ["Something Is Killing the Children", "BRZRKR", "Once & Future", "Klaus", "Power Rangers"],
        "top_creators": ["James Tynion IV", "Keanu Reeves", "Kieron Gillen", "Dan Mora", "Grant Morrison"],
        "subreddits": ["r/comicbooks", "r/boomstudios", "r/horrorcomics"],
        "sentiment_score": "95% Upvoted (Indie Horror & High-Concept King)",
        "discussion_velocity": "High Enthusiast Velocity",
        "kdp_keywords": ["something is killing the children", "brzrkr keanu reeves comic", "boom studios graphic novel", "indie horror comic", "modern monster hunter comic"],
        "sample_titles": [
            {"title": "Something Is Killing the Children Vol. 1", "asin": "1684155586", "rank": 21, "price": 14.99, "rating": 4.8, "reviews_count": 9400, "format": "Paperback"},
            {"title": "BRZRKR Vol. 1", "asin": "168415685X", "rank": 41, "price": 16.99, "rating": 4.8, "reviews_count": 7800, "format": "Paperback"},
            {"title": "Once & Future Vol. 1", "asin": "1684154911", "rank": 95, "price": 16.99, "rating": 4.8, "reviews_count": 3100, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Kickstarter Pre-Funding Masterclass", "badge": "CROWDFUNDING", "icon": "dollar-sign", "text": "Shattered comic crowdfunding records with Keanu Reeves' BRZRKR ($1.4M+), validating demand and pre-selling deluxe slipcase sets before print runs."},
            {"title": "The Modern Horror Zeitgeist (Slaughterverse)", "badge": "HORROR IP", "icon": "zap", "text": "Incubated James Tynion IV's 'Something Is Killing the Children' into a bona fide multimedia franchise with spin-offs and Netflix adaptations."},
            {"title": "A-List Celebrity Collaboration", "badge": "HOLLYWOOD", "icon": "star", "text": "Partners directly with top Hollywood talent to create genuine, high-octane graphic novels that draw massive mainstream press."}
        ],
        "praise_quotes": [
            "BOOM! Studios has replaced Vertigo as the premier destination for smart, stylish horror comics.",
            "Their trade paperbacks have incredible cover design and striking trade dress that pops off retail shelves."
        ],
        "critique_quotes": [
            "Excessive retailer incentive foil variant covers can alienate readers who just want the story.",
            "Spin-off saturation on hit series can dilute the impact of the core narrative."
        ],
        "genre_distribution": [
            {"genre": "Contemporary Horror & Monster Noir", "pct": 50},
            {"genre": "High-Action Cyberpunk & Immortality", "pct": 25},
            {"genre": "Mythological Urban Fantasy", "pct": 15},
            {"genre": "Licensed Pop Action", "pct": 10}
        ],
        "what_to_steal": [
            "Build an iconic visual motif for your protagonist (like Erica Slaughter's bandana mask) that fans immediately want to cosplay or wear.",
            "Use crowdfunding pre-orders to derisk expensive deluxe print editions."
        ],
        "vulnerability_gap": "BOOM! focuses intensely on dark, visceral horror. Creators delivering elevated sci-fi or lighthearted adventure face less competition for indie reader mindshare.",
        "counter_concept": "Launch an elevated folk-horror graphic novel centering on a secret order of cryptid wardens, pairing gritty ink work with high-contrast neon spot coloring."
    },
    "yen press": {
        "canonical_name": "Yen Press",
        "segment": "MANGA_LIGHT_NOVEL",
        "segment_label": "🎌 Light Novels & Manhwa Giants",
        "tier_badge": "Light Novel & Webtoon Powerhouse",
        "parent_company": "Kadokawa Corporation & Hachette Book Group",
        "dominant_format": "Trade Paperback & Hardcover Manhwa",
        "median_price": 16.99,
        "flagship_franchises": ["Solo Leveling", "Oshi no Ko", "Delicious in Dungeon", "Sword Art Online", "Overlord"],
        "top_creators": ["Chugong", "DUBU (REDICE Studio)", "Aka Akasaka", "Ryoko Kui", "Reki Kawahara"],
        "subreddits": ["r/sololeveling", "r/manga", "r/lightnovels", "r/yenpress"],
        "sentiment_score": "95% Upvoted (Manhwa Print King)",
        "discussion_velocity": "High Weekly Streaming & Webtoon Lift",
        "kdp_keywords": ["solo leveling comic manhwa", "delicious in dungeon manga", "light novel english paperback", "isekai fantasy graphic novel", "oshi no ko manga"],
        "sample_titles": [
            {"title": "Solo Leveling, Vol. 1 (Comic)", "asin": "1975319435", "rank": 5, "price": 17.99, "rating": 4.9, "reviews_count": 28900, "format": "Paperback"},
            {"title": "Delicious in Dungeon, Vol. 1", "asin": "0316471852", "rank": 15, "price": 15.00, "rating": 4.9, "reviews_count": 9100, "format": "Paperback"},
            {"title": "Oshi no Ko, Vol. 1", "asin": "1975363175", "rank": 31, "price": 12.99, "rating": 4.9, "reviews_count": 5200, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "The Solo Leveling Full-Color Manhwa Monopoly", "badge": "MANHWA", "icon": "zap", "text": "Mastered the print transition of Korean digital webtoons into oversized, glossy full-color graphic novels at premium $18–$20 prices."},
            {"title": "Light Novel Market Dominance", "badge": "LIGHT NOVELS", "icon": "book", "text": "Owns the premier pipeline of Japanese light novel adaptations that continuously feed anime productions and manga spin-offs."},
            {"title": "Culinary & Whimsical Fantasy Niche Mastery", "badge": "CULINARY FANTASY", "icon": "coffee", "text": "Turned 'Delicious in Dungeon' into a cultural phenomenon by marrying D&D dungeon crawls with culinary gastronomy."}
        ],
        "praise_quotes": [
            "The physical quality of Solo Leveling's full-color pages and paper stock justifies the $18 cover price completely.",
            "Yen Press brings the best Korean webtoons to physical bookshelves with gorgeous coloring."
        ],
        "critique_quotes": [
            "Volume release schedules on light novels can lag significantly behind Japanese serialization.",
            "Higher price points ($15–$20) represent a steeper barrier to entry than VIZ's $9.99 singles."
        ],
        "genre_distribution": [
            {"genre": "Korean Webtoon / System Progression", "pct": 40},
            {"genre": "Isekai & Fantasy Light Novels", "pct": 35},
            {"genre": "Seinen & Drama Manga", "pct": 25}
        ],
        "what_to_steal": [
            "Embrace the 'System / Progression Fantasy' trope: readers are obsessed with visible stat screens, skill rank-ups, and dungeon gates.",
            "Print full-color graphic novels at $16.99–$19.99 if your art quality and coloring are rich enough to justify premium perception."
        ],
        "vulnerability_gap": "Yen Press books are expensive ($17.99+). An indie creator offering a fast-paced Progression Fantasy or Dungeon Crawl comic in Kindle Unlimited for free reading can rapidly capture thousands of ravenous fans.",
        "counter_concept": "Develop a high-octane Dungeon Hunter LitRPG comic series with full-color visual stat menus, published in $14.99 paperbacks and free in Kindle Unlimited."
    },
    "seven seas entertainment": {
        "canonical_name": "Seven Seas Entertainment",
        "segment": "MANGA_INDIE",
        "segment_label": "🌊 Indie Manga & Danmei",
        "tier_badge": "Indie Manga & Danmei Titan",
        "parent_company": "Independent (Penguin Random House Distribution)",
        "dominant_format": "Large Trim Paperback & Special Editions",
        "median_price": 14.99,
        "flagship_franchises": ["Grandmaster of Demonic Cultivation", "Heaven Official's Blessing", "The Ancient Magus' Bride", "Mushoku Tensei", "Tokyo Revengers (Omnibus)"],
        "top_creators": ["Mo Xiang Tong Xiu (MXTX)", "Kore Yamazaki", "Rifujin na Magonote", "Ken Wakui"],
        "subreddits": ["r/manga", "r/DanmeiNovels", "r/MoDaoZuShi", "r/SevenSeas"],
        "sentiment_score": "95% Upvoted (Fervent Danmei & Niche Fan Loyalty)",
        "discussion_velocity": "Extreme Fandom & NYT Bestseller Power",
        "kdp_keywords": ["danmei english novel", "grandmaster of demonic cultivation", "seven seas manga paperback", "isekai light novel", "ancient magus bride manga"],
        "sample_titles": [
            {"title": "Grandmaster of Demonic Cultivation Vol. 1", "asin": "1648279193", "rank": 10, "price": 19.99, "rating": 4.9, "reviews_count": 14200, "format": "Paperback"},
            {"title": "Heaven Official's Blessing Vol. 1", "asin": "1648279177", "rank": 18, "price": 19.99, "rating": 4.9, "reviews_count": 16800, "format": "Paperback"},
            {"title": "Tokyo Revengers (Omnibus Vol. 1-2)", "asin": "1638585504", "rank": 64, "price": 22.99, "rating": 4.8, "reviews_count": 4200, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "The Chinese Danmei (BL Romance) Revolution", "badge": "DANMEI", "icon": "heart", "text": "Secured master English rights to MXTX's Chinese web novels, propelling them repeatedly onto the New York Times Bestseller list with feral fandom loyalty."},
            {"title": "Niche & Uncensored Manga Licensing", "badge": "UNCENSORED", "icon": "eye", "text": "Known for daring licensing choices (ecchi, dark isekai, monster girls) that major corporate houses shy away from."},
            {"title": "Omnibus Value Packaging", "badge": "PACKAGING", "icon": "layers", "text": "Pioneered 2-in-1 thick omnibus paperbacks for hit action series like Tokyo Revengers, maximizing perceived page-value."}
        ],
        "praise_quotes": [
            "Seven Seas listens to fans better than almost any publisher. Their Danmei special editions with postcards and bookmarks are incredible.",
            "They aren't afraid to license eccentric, off-beat manga that turns into cult classics."
        ],
        "critique_quotes": [
            "Faced past controversies regarding aggressive localization editing that required reprints.",
            "Special edition merchandise runs sell out in minutes, frustrating casual fans."
        ],
        "genre_distribution": [
            {"genre": "Chinese Danmei & High Fantasy Romance", "pct": 45},
            {"genre": "Isekai Fantasy & Reincarnation", "pct": 35},
            {"genre": "Supernatural Folklore & Romance", "pct": 20}
        ],
        "what_to_steal": [
            "Underestimate romantic fandoms at your peril: passionate romance and Danmei readers spend significantly more per book than general action readers.",
            "Bundle pre-order bonus merchandise (bookmarks, art prints, postcards) directly into early book packaging."
        ],
        "vulnerability_gap": "Seven Seas relies heavily on licensed Asian imports. High-concept Western queer fantasy and romance graphic novels have enormous untapped demand with zero licensing overhead.",
        "counter_concept": "Author an epic mythic fantasy romance comic blending Chinese Xianxia martial arts cultivation with modern Western character psychology."
    },
    "first second books": {
        "canonical_name": "First Second (Macmillan)",
        "segment": "PRESTIGE_GRAPHIC_NOVEL",
        "segment_label": "🏆 Prestige Literary & YA",
        "tier_badge": "Award-Winning Literary Authority",
        "parent_company": "Macmillan Publishers",
        "dominant_format": "Softcover & Hardcover Graphic Novel",
        "median_price": 15.99,
        "flagship_franchises": ["American Born Chinese", "The Adventure Zone", "Nimona", "Spinning", "InvestiGators"],
        "top_creators": ["Gene Luen Yang", "ND Stevenson", "Tillie Walden", "John Patrick Green", "The McElroy Brothers"],
        "subreddits": ["r/graphicnovels", "r/yalit", "r/libraries"],
        "sentiment_score": "97% Upvoted (Literary Critical Acclaim)",
        "discussion_velocity": "Sustained Academic & Library Momentum",
        "kdp_keywords": ["american born chinese graphic novel", "the adventure zone comic", "ya graphic novel award", "investigators john patrick green", "literary graphic novel"],
        "sample_titles": [
            {"title": "The Adventure Zone: Here There Be Gerblins", "asin": "1626728799", "rank": 27, "price": 17.99, "rating": 4.9, "reviews_count": 11200, "format": "Paperback"},
            {"title": "American Born Chinese", "asin": "1250811899", "rank": 52, "price": 12.99, "rating": 4.7, "reviews_count": 6900, "format": "Paperback"},
            {"title": "InvestiGators (Book 1)", "asin": "1250219957", "rank": 35, "price": 10.99, "rating": 4.9, "reviews_count": 9800, "format": "Hardcover"}
        ],
        "why_they_dominate": [
            {"title": "Eisner, Printz & National Book Award Magnet", "badge": "AWARDS", "icon": "award", "text": "Routinely sweeps major literary awards, making their titles mandatory acquisitions for school, public, and university libraries nationwide."},
            {"title": "Podcast & Creator Fanbase Conversions", "badge": "AUDIENCE", "icon": "headphones", "text": "Successfully converted massive podcast fanbases into #1 New York Times bestselling graphic novels with The Adventure Zone."},
            {"title": "InvestiGators Early-Reader Hit Machine", "badge": "KIDS COMICS", "icon": "smile", "text": "Created an unstoppable early-reader full-color mystery franchise that sells millions of copies at accessible price points."}
        ],
        "praise_quotes": [
            "First Second treats graphic novels with the same editorial seriousness and literary depth as the finest literary fiction.",
            "Their books look, feel, and read like modern classics."
        ],
        "critique_quotes": [
            "Can lean heavily into academic and institutional aesthetics that feel overly serious for casual superhero fans.",
            "Long editorial and acquisition timelines (often 3 years from greenlight to print)."
        ],
        "genre_distribution": [
            {"genre": "Literary & Autobiographical Memoir", "pct": 40},
            {"genre": "Middle-Grade Comedy & Detective", "pct": 35},
            {"genre": "Queer YA Fantasy & Sci-Fi", "pct": 25}
        ],
        "what_to_steal": [
            "Focus on deeply authentic emotional conflicts (identity, belonging, generational trauma); it attracts educators and adult readers who buy in bulk.",
            "Partner with established audio creators or YouTubers to adapt their stories into sequential graphic art."
        ],
        "vulnerability_gap": "First Second's editorial process takes years. An agile indie creator can conceive, write, illustrate, and publish a heartfelt autobiographical graphic novel in 6 months.",
        "counter_concept": "Author an emotional coming-of-age graphic novel detailing a teenage prodigy balancing competitive chess with family expectations, illustrated in rich duotone."
    },
    "vault comics": {
        "canonical_name": "Vault Comics",
        "segment": "INDIE_BOUTIQUE",
        "segment_label": "⭐ Premier Creator-Owned",
        "tier_badge": "Boutique Sci-Fi / Fantasy Innovator",
        "parent_company": "Independent (Simon & Schuster Distribution)",
        "dominant_format": "Trade Paperback & Vintage Floppies",
        "median_price": 16.99,
        "flagship_franchises": ["These Savage Shores", "Barbaric", "Wasted Space", "Money Shot", "Autumnal"],
        "top_creators": ["Ram V", "Michael Moreci", "Tim Daniel", "Sumit Kumar", "Nathan Gooden"],
        "subreddits": ["r/comicbooks", "r/VaultComics", "r/indiecomics"],
        "sentiment_score": "96% Upvoted (Cult Critical Acclaim)",
        "discussion_velocity": "High Indie Community Respect",
        "kdp_keywords": ["these savage shores graphic novel", "barbaric comic book", "vault comics trade paperback", "dark fantasy indie comic", "indie sci fi graphic novel"],
        "sample_titles": [
            {"title": "These Savage Shores", "asin": "1939433890", "rank": 68, "price": 17.99, "rating": 4.9, "reviews_count": 2900, "format": "Paperback"},
            {"title": "Barbaric Vol. 1: Murderable Offenses", "asin": "1638490333", "rank": 79, "price": 14.99, "rating": 4.8, "reviews_count": 1800, "format": "Paperback"},
            {"title": "Wasted Space Vol. 1", "asin": "1939433432", "rank": 112, "price": 14.99, "rating": 4.7, "reviews_count": 1200, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Uncompromising Sci-Fi & Dark Fantasy Curatorial Eye", "badge": "CURATION", "icon": "eye", "text": "Known as the premier boutique publisher where every release features jaw-dropping cover design, dense thematic writing, and lavish interior art."},
            {"title": "Incubator for Elite Breakout Talent", "badge": "TALENT INCUBATOR", "icon": "user-check", "text": "Discovered and elevated superstar creators like Ram V before they became A-list writers at DC and Marvel."},
            {"title": "High-Concept Irreverence (Barbaric)", "badge": "HIGH CONCEPT", "icon": "zap", "text": "Barbaric (a cursed barbarian who must do good, guided by a talking axe that gets drunk on blood) proves high-concept comedy-horror sells effortlessly."}
        ],
        "praise_quotes": [
            "Vault has the best design aesthetic in all of modern comics. Their logos, typography, and paper quality feel premium.",
            "These Savage Shores is one of the greatest graphic novels written this century."
        ],
        "critique_quotes": [
            "Smaller distribution footprint compared to Image or Dark Horse makes physical copies harder to find in general bookstores.",
            "Digital marketing can be sporadic for secondary titles."
        ],
        "genre_distribution": [
            {"genre": "High-Concept Dark Fantasy", "pct": 45},
            {"genre": "Deep-Space & Cyberpunk Sci-Fi", "pct": 35},
            {"genre": "Folk Horror & Occult", "pct": 20}
        ],
        "what_to_steal": [
            "Obsess over typographic and trade dress design: a stunning, minimalist cover with striking foil lettering instantly makes an indie comic look like a masterwork.",
            "Create a killer high-concept pitch: 'Conan the Barbarian meets a blood-drinking talking weapon' sells in one sentence."
        ],
        "vulnerability_gap": "Vault titles often remain cult favorites known only to hardcore comic enthusiasts. An indie creator applying Vault-tier artistic aesthetics with aggressive Amazon PPC can reach a massive mainstream sci-fi audience.",
        "counter_concept": "Author a dark colonial gothic fantasy where ancient Aztec shapeshifters clash with conquistadors, packaged with boutique typography and rich duotone artwork."
    },
    "webtoon unscrolled": {
        "canonical_name": "Webtoon Unscrolled",
        "segment": "WEBTOON_MANHWA",
        "segment_label": "📱 Digital Webtoons to Print",
        "tier_badge": "Digital-to-Print Sensation",
        "parent_company": "Wattpad WEBTOON Book Group",
        "dominant_format": "Full-Color Vertical Scroll Print Paperback",
        "median_price": 19.99,
        "flagship_franchises": ["Tower of God", "True Beauty", "Cursed Princess Club", "Boyfriends", "Sweet Home"],
        "top_creators": ["SIU", "Yaongyi", "LambCat", "Refrainbow", "Carnby Kim"],
        "subreddits": ["r/webtoons", "r/TowerofGod", "r/TrueBeautyWebtoon"],
        "sentiment_score": "96% Upvoted (Gen Z Fandom Cult)",
        "discussion_velocity": "Massive Digital-to-Physical Foot traffic",
        "kdp_keywords": ["tower of god graphic novel", "true beauty webtoon book", "full color webtoon print", "korean manhwa english", "webtoon unscrolled paperback"],
        "sample_titles": [
            {"title": "Tower of God, Vol. 1", "asin": "1990259546", "rank": 24, "price": 19.99, "rating": 4.9, "reviews_count": 8900, "format": "Paperback"},
            {"title": "True Beauty, Vol. 1", "asin": "1990259562", "rank": 39, "price": 19.99, "rating": 4.8, "reviews_count": 6100, "format": "Paperback"},
            {"title": "Cursed Princess Club Vol. 1", "asin": "1990259589", "rank": 47, "price": 18.99, "rating": 4.9, "reviews_count": 4800, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Pre-Sold Billions-of-Views Digital Audience", "badge": "DIGITAL FUNNEL", "icon": "eye", "text": "Titles arrive in physical print with pre-existing digital audiences exceeding 500 million to 1 billion reads on the Webtoon app."},
            {"title": "Full-Color Heavy Gloss Print Standard", "badge": "PRINT FINISH", "icon": "layers", "text": "Every page is lavish, full-color glossy print, making the $19.99 price point feel completely justifiable to teen and young adult buyers."},
            {"title": "Direct Tap into Female & Diverse Reading Cohorts", "badge": "DEMOGRAPHICS", "icon": "users", "text": "Reaches the fastest-growing demographic in comics: teen girls and young women who read romance, slice-of-life, and emotional dramas."}
        ],
        "praise_quotes": [
            "Having physical editions of webtoons you read on your phone for years is pure joy. The formatting transition to paper is seamless.",
            "Webtoon Unscrolled publishes the most visually vibrant, colorful books on comic store shelves."
        ],
        "critique_quotes": [
            "Vertical scroll reformatting into traditional panel pages can occasionally create white-space gaps.",
            "$19.99 cover price is on the high side for teen buyers purchasing with their own allowance."
        ],
        "genre_distribution": [
            {"genre": "Romance & High-School Drama", "pct": 45},
            {"genre": "Action & Tower Progression Manhwa", "pct": 35},
            {"genre": "Comedy & Subversive Fairy Tales", "pct": 20}
        ],
        "what_to_steal": [
            "Build your initial readership digitally on vertical webtoon platforms (Webtoon, Tapas) before publishing high-ticket physical editions on Amazon.",
            "Do not shy away from full-color romance and drama: it is the single most passionate consumer base in sequential art today."
        ],
        "vulnerability_gap": "Many webtoon print adaptations struggle with awkward panel restructuring from the vertical format. Creators who design their work from day one for BOTH web scroll and print layout have a massive aesthetic advantage.",
        "counter_concept": "Create a vibrant, full-color Modern Supernatural Romance comic designed for hybrid vertical-scroll and print reading, priced at an accessible $14.99 on Amazon."
    },
    "titan comics": {
        "canonical_name": "Titan Comics",
        "segment": "LICENSED_POP",
        "segment_label": "🎮 Gaming & Pop Culture Titans",
        "tier_badge": "Gaming & Pop Culture Licensor",
        "parent_company": "Titan Publishing Group (UK)",
        "dominant_format": "Trade Paperback & Hardcover Omnibus",
        "median_price": 17.99,
        "flagship_franchises": ["Conan the Barbarian", "Blade Runner 2019", "Doctor Who", "Dark Souls", "Robotech"],
        "top_creators": ["Jim Zub", "Mike Johnson", "Andres Guinaldo", "George Mann"],
        "subreddits": ["r/comicbooks", "r/ConanTheBarbarian", "r/bladerunner", "r/doctorwho"],
        "sentiment_score": "92% Upvoted (Faithful Cult Canon)",
        "discussion_velocity": "High Pop Culture & Gaming Tie-In",
        "kdp_keywords": ["conan the barbarian comic", "blade runner graphic novel", "doctor who comic collection", "gaming comic dark souls", "titan comics paperback"],
        "sample_titles": [
            {"title": "Conan the Barbarian: Bound in Black Stone", "asin": "1787740149", "rank": 43, "price": 17.99, "rating": 4.9, "reviews_count": 3200, "format": "Paperback"},
            {"title": "Blade Runner 2019 Vol. 1: Los Angeles", "asin": "1787732294", "rank": 88, "price": 16.99, "rating": 4.8, "reviews_count": 2800, "format": "Paperback"},
            {"title": "Dark Souls: The Complete Collection", "asin": "1787736656", "rank": 96, "price": 24.99, "rating": 4.8, "reviews_count": 2100, "format": "Paperback"}
        ],
        "why_they_dominate": [
            {"title": "Fiercely Faithful Canon Stewardship", "badge": "CANON FIDELITY", "icon": "shield", "text": "Treats beloved pop culture lore (Conan, Blade Runner) with profound respect and top-tier writers, winning over notoriously cynical fandoms."},
            {"title": "Sword & Sorcery Reinvigoration", "badge": "SWORD & SORCERY", "icon": "compass", "text": "Resurrected Conan the Barbarian to massive critical and commercial acclaim with Jim Zub, proving classic heroic pulp has immense staying power."},
            {"title": "Video Game Cross-Marketing Pipeline", "badge": "GAMING LIFT", "icon": "tv", "text": "Directly targets hardcore gamers with official lore expansions for games like Dark Souls, Bloodborne, and Horizon Zero Dawn."}
        ],
        "praise_quotes": [
            "Titan's new Conan run is the best Conan comic in 25 years. Gritty, bloody, and true to Robert E. Howard.",
            "Their Blade Runner comics feel genuinely like lost scenes from the cinema masterpieces."
        ],
        "critique_quotes": [
            "Heavy reliance on licensed IP means they rarely own the underlying equity or film rights.",
            "Pricing on single issues and trade paperbacks has crept upward steadily."
        ],
        "genre_distribution": [
            {"genre": "Sword & Sorcery Pulp Fantasy", "pct": 45},
            {"genre": "Cyberpunk & Dystopian Sci-Fi", "pct": 35},
            {"genre": "Gothic Gaming Lore", "pct": 20}
        ],
        "what_to_steal": [
            "Embrace unapologetic, gritty heroic fantasy: the market is starved for straightforward, muscular pulp adventure that avoids modern cynical irony.",
            "Write stories that seamlessly expand existing beloved cinematic worlds."
        ],
        "vulnerability_gap": "Licensing fees eat up massive publisher margins. An indie author can create original Sword & Sorcery or Cyberpunk with zero licensing overhead and capture 100% of the profits.",
        "counter_concept": "Launch an original Bronze Age Barbarian & Monster-Hunting epic featuring muscular oil-painted covers, published at $14.99 in paperback."
    }
}
