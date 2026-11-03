"""
KDP Economics, Royalties & Publishing Metadata Diagnostics.
Amazon KDP Print cost engine, daily sales velocity estimation, and trademark protection.
"""
import re
import math

COMIC_STOPWORDS = {
    "the", "a", "an", "and", "or", "in", "on", "at", "to", "for", "of", "with", "by", "from", "about",
    "into", "through", "during", "before", "after", "above", "below", "vol", "volume", "book", "edition",
    "part", "chapter", "issue", "no", "number", "comic", "comics", "graphic", "novel", "novels", "paperback",
    "hardcover", "kindle", "deluxe", "special", "anniversary", "complete", "series", "collection", "omnibus",
    "story", "tales", "adventures", "chronicles", "official", "illustrated"
}

MAJOR_PUBLISHERS = [
    "Marvel", "DC", "Batman", "Spider-Man", "Superman", "X-Men", "VIZ Media", "Viz", "Kodansha",
    "Yen Press", "Seven Seas", "Square Enix", "Scholastic", "Graphix", "Dav Pilkey", "Raina Telgemeier",
    "Image Comics", "Dark Horse", "IDW", "BOOM! Studios", "Boom!", "Dynamite", "Oni Press",
    "Fantagraphics", "First Second", "Macmillan", "Penguin", "Random House", "HarperCollins", "Simon & Schuster", "Titan"
]

# Trademarked characters, creators, franchises & publisher brands to exclude from KDP keywords
TRADEMARK_PROTECTED_TERMS = {
    # Disney & Classics
    "disney", "walt disney", "mickey", "mickey mouse", "donald", "donald duck", "duck", "uncle scrooge", "scrooge",
    "scrooge mcduck", "mcduck", "carl barks", "barks", "don rosa", "peanuts", "snoopy", "charlie brown", "schulz",
    "charles schulz", "woodstock", "linus", "garfield", "jim davis", "calvin and hobbes", "calvin", "hobbes",
    "bill watterson", "watterson", "tintin", "herge", "hergé", "asterix", "obelix", "goscinny", "uderzo", "lucky luke",
    # Marvel & DC Universes
    "marvel", "spider-man", "spiderman", "peter parker", "avengers", "iron man", "tony stark", "captain america",
    "thor", "hulk", "bruce banner", "x-men", "xmen", "wolverine", "logan", "deadpool", "stan lee", "jack kirby",
    "thanos", "venom", "black panther", "wakanda", "daredevil", "punisher", "carnage", "loki", "magneto",
    "fantastic four", "doctor strange", "dc", "dc comics", "batman", "bruce wayne", "superman", "clark kent",
    "wonder woman", "joker", "harley quinn", "harley", "gotham", "justice league", "flash", "barry allen",
    "robin", "nightwing", "green lantern", "aquaman", "sandman", "neil gaiman", "watchmen", "alan moore",
    "scott snyder", "jim lee", "spawn", "todd mcfarlane", "hellboy", "mike mignola",
    # Manga & Anime Franchises
    "shonen jump", "shonen", "viz", "viz media", "dragon ball", "dragonball", "goku", "vegeta", "toriyama",
    "akira toriyama", "naruto", "sasuke", "one piece", "luffy", "zoro", "eiichiro oda", "oda", "bleach", "ichigo",
    "jujutsu kaisen", "sukuna", "gojo", "demon slayer", "kimetsu", "tanjiro", "attack on titan", "eren", "solo leveling",
    "jinwoo", "my hero academia", "deku", "chainsaw man", "denji", "berserk", "guts", "kentaro miura", "death note",
    "sailor moon", "tokyo ghoul", "spy x family", "anya", "pokemon", "pikachu", "nintendo", "zelda", "dungeon crawler carl",
    # Big YA, Webtoon & Scholastic Brands
    "dog man", "dogman", "dav pilkey", "pilkey", "captain underpants", "underpants", "cat kid", "comic club",
    "diary of a wimpy kid", "wimpy kid", "jeff kinney", "kinney", "greg heffley", "raina telgemeier", "heartstopper",
    "alice oseman", "lore olympus", "rachel smythe", "five nights at freddy", "fnaf", "dark horse", "image comics",
    "idw", "boom! studios", "boom studios", "dynamite", "fantagraphics", "drawn & quarterly", "first second",
    "kodansha", "yen press", "seven seas"
}

def is_trademark_protected(term: str) -> bool:
    """Checks if a term or any of its words matches a protected trademark."""
    if not term:
        return False
    t_lower = term.lower().strip()
    if t_lower in TRADEMARK_PROTECTED_TERMS:
        return True
    return any(re.search(r"\b" + re.escape(tm) + r"\b", t_lower) for tm in TRADEMARK_PROTECTED_TERMS)

def calculate_kdp_royalty(list_price: float, page_count: int = 160, color_mode: str = "Standard Color", binding: str = "Paperback") -> dict:
    """
    Computes exact Amazon KDP Print printing cost and author royalty for Amazon.com.
    Royalty Formula: Royalty = (60% * List Price) - Print Cost
    """
    if not list_price or list_price <= 0:
        return {"print_cost": 0.0, "royalty": 0.0, "margin_pct": 0.0, "min_price": 0.0}

    pages = max(24, int(page_count))
    base_cost = 0.0
    per_page_cost = 0.0

    if color_mode == "Black & White":
        if pages <= 108:
            base_cost = 2.30
            per_page_cost = 0.0
        else:
            base_cost = 1.00
            per_page_cost = 0.012
    elif color_mode == "Standard Color":
        base_cost = 1.00
        per_page_cost = 0.036
    else:  # Premium Color
        if pages <= 40:
            base_cost = 3.65
            per_page_cost = 0.0
        else:
            base_cost = 0.85
            per_page_cost = 0.070

    print_cost = base_cost + (pages * per_page_cost)
    if binding == "Hardcover":
        print_cost += 4.00

    min_price = print_cost / 0.60
    royalty = (0.60 * list_price) - print_cost
    royalty = max(0.0, round(royalty, 2))
    margin_pct = round((royalty / list_price) * 100, 1) if list_price > 0 else 0.0

    return {
        "print_cost": round(print_cost, 2),
        "royalty": royalty,
        "margin_pct": margin_pct,
        "min_price": round(min_price, 2)
    }

def calculate_offset_print_cost(page_count: int = 192, is_manga: bool = False, is_color: bool = False, binding: str = "Paperback", run_size: str = "bulk") -> float:
    """
    Computes realistic commercial offset printing costs for trade publishers (Viz, Kodansha, Image, etc.)
    versus indie offset short runs (Kickstarter / small press).
    
    Industry Benchmarks:
    - Manga (B&W interior, 50-65gsm paper, 4C cover with gloss/matte lamination, 5" x 7.5"):
      * Bulk Offset Run (5,000 - 20,000 units): ~$0.85 - $1.25 / unit
      * Indie Short Run (1,000 - 2,500 units): ~$1.70 - $2.30 / unit
    - Western Graphic Novel (Full color interior, 85-100gsm woodfree/coated, 6.6" x 10.2"):
      * Bulk Offset Run (5,000 - 15,000 units): ~$1.60 - $2.40 / unit
      * Indie Short Run (1,000 - 2,500 units): ~$2.80 - $3.80 / unit
    - Hardcover case-wrap binding adds ~$1.20 - $1.80 in offset runs.
    """
    pages = max(24, int(page_count or 160))
    
    if is_manga or not is_color:
        # Standard Manga / B&W Offset: base cover/setup ~$0.45 + ~$0.0036/page in bulk
        if run_size == "bulk":
            unit_cost = 0.45 + (pages * 0.0036) # e.g. 192 pages = $0.45 + $0.69 = $1.14
        else: # short_run (1k-2.5k)
            unit_cost = 0.85 + (pages * 0.0062) # e.g. 192 pages = $0.85 + $1.19 = $2.04
    else:
        # Full Color Graphic Novel Offset: base setup ~$0.70 + ~$0.0085/page in bulk
        if run_size == "bulk":
            unit_cost = 0.70 + (pages * 0.0085) # e.g. 160 pages = $0.70 + $1.36 = $2.06
        else: # short_run
            unit_cost = 1.10 + (pages * 0.0135) # e.g. 160 pages = $1.10 + $2.16 = $3.26
            
    if binding == "Hardcover":
        unit_cost += 1.40 if run_size == "bulk" else 2.20
        
    return round(unit_cost, 2)

def calculate_publishing_economics(
    list_price: float,
    page_count: int = 160,
    is_manga: bool = False,
    is_color: bool = False,
    binding: str = "Paperback",
    wholesale_discount_pct: float = 50.0
) -> dict:
    """
    Computes dual-track publishing unit economics:
    1. Commercial Offset Printing (The true publisher standard for Viz, Kodansha, Image Comics, etc.)
       Wholesale Model: Publisher sells to distributor/retailer (Diamond, PRH, Ingram, Amazon Vendor)
       at 50% discount (standard 45-55% trade discount).
       Publisher Net Cashflow = (List Price * 50%) - Offset Print Cost
    2. Amazon KDP Print-on-Demand (Indie self-publishing alternative)
       Royalty Formula = (60% * List Price) - KDP POD Print Cost
    """
    if not list_price or list_price <= 0:
        list_price = 12.99
    
    pages = max(24, int(page_count or 160))
    
    # 1. Commercial Offset (Traditional Publisher Benchmark)
    bulk_offset_cost = calculate_offset_print_cost(pages, is_manga=is_manga, is_color=is_color, binding=binding, run_size="bulk")
    indie_offset_cost = calculate_offset_print_cost(pages, is_manga=is_manga, is_color=is_color, binding=binding, run_size="short_run")
    
    wholesale_rate = (100.0 - wholesale_discount_pct) / 100.0 # typically 0.50
    publisher_gross_rev = list_price * wholesale_rate # e.g. $10.95 * 0.50 = $5.475
    publisher_net_margin = round(max(0.0, publisher_gross_rev - bulk_offset_cost), 2)
    publisher_margin_pct = round((publisher_net_margin / list_price) * 100, 1) if list_price > 0 else 0.0
    
    # 2. Amazon KDP Print-On-Demand (Indie POD Alternative)
    kdp_color_mode = "Black & White" if (is_manga or not is_color) else "Standard Color"
    kdp_data = calculate_kdp_royalty(list_price, page_count=pages, color_mode=kdp_color_mode, binding=binding)
    
    return {
        "list_price": round(list_price, 2),
        "page_count": pages,
        "is_manga": is_manga,
        "is_color": is_color,
        "binding": binding,
        "color_mode_label": "Black & White (Manga Standard)" if (is_manga or not is_color) else "Standard Color",
        
        # Primary: Traditional Publisher Offset Benchmark
        "publisher_offset": {
            "model_name": "Commercial Offset Printing",
            "benchmark_label": "Publisher Standard (Bulk Run)",
            "unit_print_cost": bulk_offset_cost,
            "short_run_print_cost": indie_offset_cost,
            "wholesale_discount_pct": wholesale_discount_pct,
            "publisher_gross_per_unit": round(publisher_gross_rev, 2),
            "publisher_net_margin": publisher_net_margin,
            "publisher_margin_pct": publisher_margin_pct,
            "paper_spec": "50–65gsm Manga Werkdruck / Bulky Offset" if is_manga else "85–100gsm Coated Graphic Stock"
        },
        
        # Secondary: KDP Print-on-Demand Alternative
        "kdp_pod": {
            "model_name": "Amazon KDP Print-on-Demand",
            "benchmark_label": "Indie POD Alternative",
            "unit_print_cost": kdp_data["print_cost"],
            "unit_royalty": kdp_data["royalty"],
            "margin_pct": kdp_data["margin_pct"],
            "color_mode": kdp_color_mode,
            "distribution_rate_pct": 60.0
        },
        
        # Backward-compatibility bridge
        "print_cost": bulk_offset_cost,
        "unit_royalty": publisher_net_margin,
        "margin_pct": publisher_margin_pct
    }

def detect_publisher_category(title: str, author: str) -> str:
    combined = f"{title} {author}".lower()
    for pub in MAJOR_PUBLISHERS:
        if pub.lower() in combined:
            return "Major Publisher"
    return "Indie / Creator-Owned"

def detect_volume_info(title: str) -> dict:
    if not title:
        return {"type": "Standalone", "vol_num": None, "label": "Standalone Graphic Novel"}
    
    t_lower = title.lower()
    
    match_vol1 = re.search(r"\b(vol(?:ume)?\.?\s*0?1|book\s*0?1|part\s*0?1|#\s*0?1)\b", t_lower)
    if match_vol1:
        return {"type": "Volume 1", "vol_num": 1, "label": "Volume 1 (Reader Onramp)"}
    
    match_vol_n = re.search(r"\b(?:vol(?:ume)?\.?|book|part|#)\s*([0-9]{1,3})\b", t_lower)
    if match_vol_n:
        try:
            num = int(match_vol_n.group(1))
            if num > 1:
                return {
                    "type": "Sequel",
                    "vol_num": num,
                    "label": f"Sequel (Vol. #{num}) - Core Fanbase"
                }
        except ValueError:
            pass

    if "omnibus" in t_lower or "compendium" in t_lower or "complete collection" in t_lower:
        return {"type": "Omnibus", "vol_num": None, "label": "Omnibus / Collected"}

    return {"type": "Standalone", "vol_num": None, "label": "Standalone Graphic Novel"}

def estimate_daily_sales(rank: int, category_key: str = "comics_main") -> int:
    if not rank or rank <= 0:
        return 0
    
    base_factor = 450.0
    if "manga" in category_key:
        base_factor = 500.0
    elif "kindle" in category_key:
        base_factor = 350.0
    elif "comic_strips" in category_key:
        base_factor = 180.0

    units = base_factor * math.pow(rank, -0.68)
    return max(5, int(round(units)))
