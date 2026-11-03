"""
Comic Blueprint Engine.
Generates concept archetypes and publishing blueprints based on category bestseller tropes and keywords.
"""
import pandas as pd

def generate_comic_blueprints(df: pd.DataFrame, kw_df: pd.DataFrame) -> list:
    """
    Generates 6 distinct comic blueprint archetypes tailored to trending tropes and keywords.
    """
    top_tropes = [row["keyword"] for _, row in kw_df.head(8).iterrows()] if not kw_df.empty else ["Fantasy", "Humor", "Action", "Romance", "Adventure", "Sci-Fi"]
    t = (top_tropes + ["Fantasy", "Humor", "Action", "Romance", "Adventure", "Sci-Fi"])[:8]
    t1, t2, t3, t4, t5, t6 = t[0], t[1], t[2], t[3], t[4], t[5]

    blueprints = [
        {
            "id": "bp-indie-graphic-novel",
            "badge": "RECOMMENDED FOR INDIE CREATORS",
            "title": f"The '{t1} & {t2}' Breakout Graphic Novel",
            "premise": f"Character-driven narrative combining the viral appeal of **{t1}** with **{t2}** pacing. Designed for web-first reader conversion into premium physical ownership.",
            "format": "Paperback (6\" x 9\"), Standard Color, 160 Pages",
            "price": "$14.99",
            "est_royalty": "$4.23 Net Royalty / Copy (60% KDP Distribution)",
            "strategy": "Serialize episodes on Webtoon/Substack/Instagram, then launch physical Volume 1 on Amazon KDP backed by a Kickstarter campaign.",
            "target_velocity": "Rank 40–70 (~45–65 copies/day • ~$5,700–$8,200 Net Profit/Month)"
        },
        {
            "id": "bp-manga-binge",
            "badge": "FAST PACING & SERIALIZATION",
            "title": f"The '{t1} & {t3}' Shonen / Dark Manga Format",
            "premise": f"High-adrenaline black & white serial with steep cliffhangers. Low print cost unlocks aggressive pricing and high reader binge-reading velocity.",
            "format": "Paperback (5\" x 7.5\" Manga Trim), B&W, 192 Pages",
            "price": "$11.99",
            "est_royalty": "$3.89 Net Royalty / Copy",
            "strategy": "Release on a strict 90-day cadence to capitalize on the Volume 1 reader onramp effect and algorithm recommendations.",
            "target_velocity": "Top 50 Manga (~55–85 copies/day • ~$6,400–$9,900 Net Profit/Month)"
        },
        {
            "id": "bp-deluxe-hardcover",
            "badge": "PREMIUM COLLECTOR EDITION",
            "title": f"The '{t1}' Deluxe Hardcover Omnibus",
            "premise": f"Oversized collector edition with foil-stamping, author commentary, and variant cover galleries targeting comic connoisseurs.",
            "format": "Hardcover (7\" x 10\"), Premium Color, 144 Pages",
            "price": "$29.99",
            "est_royalty": "$6.09 Net Royalty / Copy",
            "strategy": "Direct-to-consumer and Amazon high-ticket pricing. Positioned as a trophy item for diehard fans.",
            "target_velocity": "Rank 70–90 (~20–30 copies/day • ~$3,600–$5,400 Net Profit/Month)"
        },
        {
            "id": "bp-webcomic-gift",
            "badge": "VIRAL SOCIAL-FIRST FORMAT",
            "title": f"The '{t2} & {t4}' Webcomic Gift Collection",
            "premise": f"Bite-sized visual humor and relatable character vignettes bridging **{t2}** with **{t4}**. Optimized as an impulse-buy gift book.",
            "format": "Square Paperback (7.5\" x 7.5\"), Full Color, 128 Pages",
            "price": "$15.99",
            "est_royalty": "$4.65 Net Royalty / Copy",
            "strategy": "Build audience through viral 4-panel social strips, then convert followers into physical holiday gift buyers.",
            "target_velocity": "Rank 50–80 (~35–50 copies/day • ~$4,800–$6,900 Net Profit/Month)"
        },
        {
            "id": "bp-ya-middle-grade",
            "badge": "HIGH-VOLUME YA / MIDDLE GRADE",
            "title": f"The '{t3} & {t5}' YA Fantasy Quest Adventure",
            "premise": f"Vibrant youth-oriented adventure combining **{t3}** worldbuilding with **{t5}** themes. Positioned for library and school book fair adoption.",
            "format": "Paperback (5.5\" x 8.25\"), Standard Color, 208 Pages",
            "price": "$12.99",
            "est_royalty": "$3.45 Net Royalty / Copy",
            "strategy": "Target middle-grade reader clubs and teacher-librarian recommendations with high emotional resonance.",
            "target_velocity": "Rank 30–60 (~60–90 copies/day • ~$6,200–$9,300 Net Profit/Month)"
        },
        {
            "id": "bp-compendium-brick",
            "badge": "CREATIVE DUO COMPENDIUM BRICK",
            "title": f"The '{t1} & {t6}' Creator-Owned Compendium",
            "premise": f"Massive 12-issue omnibus powered by writer/artist partnership synergy. Combines **{t1}** plot velocity with **{t6}** visual spectacle.",
            "format": "Thick Paperback (6\" x 9\"), B&W / Halftone, 360 Pages",
            "price": "$19.99",
            "est_royalty": "$7.15 Net Royalty / Copy",
            "strategy": "Serial issues published digitally, collected into a heavyweight 350+ page compendium for binge-reading fans.",
            "target_velocity": "Rank 60–90 (~25–40 copies/day • ~$5,300–$8,500 Net Profit/Month)"
        }
    ]
    return blueprints
