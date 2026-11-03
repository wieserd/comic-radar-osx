"""
Comic Radar OS - Multi-Language Edition Resolver
Extracts language classification from book ASIN / ISBN-10 / ISBN-13 identifiers,
detects manga status, and resolves cross-language editions (EN, DE, ES, JA).
"""

import re
from typing import Dict, Any, List, Optional

# Standard ISBN Group Identifiers for Language & Country
ISBN_GROUP_LANGUAGES = {
    # 1-digit / 2-digit ISBN-10 prefixes
    "0": {"code": "en", "name": "English", "flag": "🇬🇧", "market": "amazon.com"},
    "1": {"code": "en", "name": "English", "flag": "🇬🇧", "market": "amazon.co.uk"},
    "2": {"code": "fr", "name": "French", "flag": "🇫🇷", "market": "amazon.fr"},
    "3": {"code": "de", "name": "German", "flag": "🇩🇪", "market": "amazon.de"},
    "4": {"code": "ja", "name": "Japanese", "flag": "🇯🇵", "market": "amazon.co.jp"},
    "84": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "88": {"code": "it", "name": "Italian", "flag": "🇮🇹", "market": "amazon.it"},
    # Latin American Spanish groups
    "950": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "956": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "958": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "968": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "970": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    "972": {"code": "pt", "name": "Portuguese", "flag": "🇵🇹", "market": "amazon.es"},
    "987": {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
}

# Domain to language fallback
DOMAIN_LANGUAGES = {
    "www.amazon.es": {"code": "es", "name": "Spanish", "flag": "🇪🇸"},
    "amazon.es": {"code": "es", "name": "Spanish", "flag": "🇪🇸"},
    "www.amazon.de": {"code": "de", "name": "German", "flag": "🇩🇪"},
    "amazon.de": {"code": "de", "name": "German", "flag": "🇩🇪"},
    "www.amazon.co.jp": {"code": "ja", "name": "Japanese", "flag": "🇯🇵"},
    "amazon.co.jp": {"code": "ja", "name": "Japanese", "flag": "🇯🇵"},
    "www.amazon.fr": {"code": "fr", "name": "French", "flag": "🇫🇷"},
    "amazon.fr": {"code": "fr", "name": "French", "flag": "🇫🇷"},
    "www.amazon.it": {"code": "it", "name": "Italian", "flag": "🇮🇹"},
    "amazon.it": {"code": "it", "name": "Italian", "flag": "🇮🇹"},
    "www.amazon.com": {"code": "en", "name": "English", "flag": "🇬🇧"},
    "amazon.com": {"code": "en", "name": "English", "flag": "🇬🇧"},
    "www.amazon.co.uk": {"code": "en", "name": "English", "flag": "🇬🇧"},
    "amazon.co.uk": {"code": "en", "name": "English", "flag": "🇬🇧"},
}

# Verified multi-language volume editions registry:
# Key: (normalized_series_slug, volume_number_float) -> { lang_code: asin }
KNOWN_MULTI_LANGUAGE_EDITIONS: Dict[tuple, Dict[str, str]] = {
    # Ranma 1/2 (Rumiko Takahashi)
    ("ranma-1-2", 1.0): {"en": "1421565943", "de": "3898850085", "es": "848449151X", "ja": "409122031X"},
    ("ranma-1-2", 2.0): {"en": "1421565951", "de": "3898850093", "es": "8484491528", "ja": "4091220328"},
    ("ranma-1-2", 3.0): {"en": "142156596X", "de": "3898850107", "es": "8484491536", "ja": "4091220336"},
    ("ranma-1-2", 4.0): {"en": "1421565978", "de": "3898850115", "es": "8484491544", "ja": "4091220344"},
    ("ranma-1-2", 5.0): {"en": "1421565986", "de": "3898850123", "es": "8484491552", "ja": "4091220352"},
    ("ranma-1-2-2-in-1-edition", 5.0): {"en": "1421565986", "de": "3898850123", "es": "8484491552", "ja": "4091220352"},
    ("ranma-1-2", 6.0): {"en": "1421565994", "de": "3898850131", "es": "8484491560", "ja": "4091220360"},
    # Invincible (Robert Kirkman) - Western Comic: No Japanese
    ("invincible", 1.0): {"en": "158240500X", "de": "395981033X", "es": "8416880914"},
    ("invincible-compendium", 1.0): {"en": "158240500X", "de": "395981033X", "es": "8416880914"},
    # The Walking Dead (Robert Kirkman) - Western Comic: No Japanese
    ("the-walking-dead", 1.0): {"en": "1607060760", "de": "3866072120", "es": "8468478440"},
    ("the-walking-dead-compendium", 1.0): {"en": "1607060760", "de": "3866072120", "es": "8468478440"},
    # Saga (Brian K. Vaughan) - Western Comic: No Japanese
    ("saga", 1.0): {"en": "1607066017", "de": "3864251265", "es": "8415866179"},
    # Solo Leveling (Chugong / DUBU) - Manga / Manhwa
    ("solo-leveling", 1.0): {"en": "1975319435", "de": "3963588050", "es": "8467945533", "ja": "4040645084"},
    # One Piece (Eiichiro Oda) - Manga
    ("one-piece", 1.0): {"en": "1569319014", "de": "3551748612", "es": "8467406985", "ja": "4088725093"},
    # Death Note (Tsugumi Ohba / Takeshi Obata) - Manga
    ("death-note", 1.0): {"en": "1421501686", "de": "3866071612", "es": "8467431718", "ja": "4088736214"},
    # Berserk (Kentaro Miura) - Manga
    ("berserk", 1.0): {"en": "1506711987", "de": "3741612002", "es": "8491465223", "ja": "4592135749"},
    # Lore Olympus (Rachel Smythe) - Webtoon: No Japanese
    ("lore-olympus", 1.0): {"en": "1984860854", "de": "3845846618", "es": "8418043653"},
    # Dungeon Crawler Carl (Matt Dinniman) - Indie / Progression: EN + DE
    ("dungeon-crawler-carl", 1.0): {"en": "1638493650", "de": "3453322880"}
}

def clean_isbn(raw: str) -> str:
    """Strips hyphens, whitespace, and upper-cases check digits."""
    return re.sub(r"[^0-9X]", "", (raw or "").upper())

def detect_asin_language(asin: str, text: str = "", domain: str = "") -> Dict[str, str]:
    """
    Identifies language from ISBN group code, text clues, or Amazon domain.
    Returns: {"code": "es", "name": "Spanish", "flag": "🇪🇸"}
    """
    c_asin = clean_isbn(asin)

    # 1. ISBN-13 prefix handling (978-XX... or 979-XX...)
    if len(c_asin) == 13 and c_asin.startswith(("978", "979")):
        sub = c_asin[3:]
        # Match 1-3 digit country prefix in the sub-ISBN
        for prefix, lang in sorted(ISBN_GROUP_LANGUAGES.items(), key=lambda x: -len(x[0])):
            if sub.startswith(prefix):
                return {**lang, "detected_by": f"isbn13_group_{prefix}"}

    # 2. ISBN-10 prefix handling (e.g. 8484491552 -> '84' -> Spanish)
    if len(c_asin) == 10:
        for prefix, lang in sorted(ISBN_GROUP_LANGUAGES.items(), key=lambda x: -len(x[0])):
            if c_asin.startswith(prefix):
                return {**lang, "detected_by": f"isbn10_group_{prefix}"}

    # 3. Explicit product text clues (e.g. "Language: Spanish" or "Sprache: Spanisch")
    if text:
        m = re.search(r"(?:Language|Sprache|Idioma|Langue)\s*[:\n]\s*([A-Za-zäöüÄÖÜéáíóúñ]+)", text, re.IGNORECASE)
        if m:
            val = m.group(1).lower()
            if any(w in val for w in ["span", "español", "espanol"]):
                return {"code": "es", "name": "Spanish", "flag": "🇪🇸", "detected_by": "text_bullet"}
            if any(w in val for w in ["germ", "deutsch"]):
                return {"code": "de", "name": "German", "flag": "🇩🇪", "detected_by": "text_bullet"}
            if any(w in val for w in ["japan", "nihon"]):
                return {"code": "ja", "name": "Japanese", "flag": "🇯🇵", "detected_by": "text_bullet"}
            if any(w in val for w in ["engl"]):
                return {"code": "en", "name": "English", "flag": "🇬🇧", "detected_by": "text_bullet"}
            if any(w in val for w in ["fren", "franz", "franç"]):
                return {"code": "fr", "name": "French", "flag": "🇫🇷", "detected_by": "text_bullet"}
            if any(w in val for w in ["ital"]):
                return {"code": "it", "name": "Italian", "flag": "🇮🇹", "detected_by": "text_bullet"}

    # 4. Domain fallback
    if domain in DOMAIN_LANGUAGES:
        return {**DOMAIN_LANGUAGES[domain], "detected_by": f"domain_{domain}"}

    # Default fallback to English
    return {"code": "en", "name": "English", "flag": "🇬🇧", "detected_by": "default_fallback"}

def is_manga_title(title: str = "", author: str = "", publisher: str = "", tropes: list = None) -> bool:
    """
    Determines if a title is Manga / Japanese comic.
    Japanese editions are only applicable for Manga.
    """
    text = f"{title} {author} {publisher}".lower()

    # Known manga creators
    manga_creators = [
        "rumiko takahashi", "eiichiro oda", "akira toriyama", "kentaro miura",
        "tsugumi ohba", "takeshi obata", "sumiko arai", "inio asano",
        "masashi kishimoto", "tite kubo", "hajime isayama", "koyoharu gotouge",
        "tatsuki fujimoto", "gege akutami", "chugong", "dubu", "akihisa ikeda",
        "matsuri hino", "tomohito oda", "junji ito", "naoki urasawa", "osamu tezuka"
    ]
    if any(c in text for c in manga_creators):
        return True

    # Known manga publishers
    manga_publishers = [
        "viz media", "kodansha", "yen press", "square enix", "shogakukan",
        "shueisha", "glénat manga", "glenat manga", "egmont manga", "carlsen manga",
        "manga cult", "tokyopop", "dark horse manga", "seven seas"
    ]
    if any(p in text for p in manga_publishers):
        return True

    # Manga format keywords
    if any(k in text for k in ["manga", "tankobon", "shonen", "seinen", "shojo", "josei", "doujinshi", "dojinshi", "manhwa"]):
        return True

    # Tropes checking
    if tropes:
        manga_tropes = {"onsen-encounter", "dojinshi-alternate-universe", "school-life-comedy", "isekai-transport", "yuri-romance"}
        t_slugs = {str(t.get("slug") if isinstance(t, dict) else t) for t in tropes}
        if t_slugs & manga_tropes:
            return True

    return False

def _normalize_title_key(title: str) -> str:
    """Reduces a title into a normalized series slug for lookup."""
    clean = re.sub(r"\(.*?\)", "", title)
    clean = re.sub(r"\b(?:vol(?:ume)?\.?|band|tomo|#)\s*\d+.*", "", clean, flags=re.IGNORECASE)
    clean = re.sub(r"[^a-zA-Z0-9]+", "-", clean.strip().lower())
    clean = re.sub(r"-+", "-", clean).strip("-")
    return clean

def resolve_language_editions(product: dict, series_telemetry: dict = None) -> dict:
    """
    Builds the full multi-language intelligence structure for an ASIN.
    Resolves English, German, Spanish, and Japanese (only for manga).
    """
    asin = str(product.get("asin") or "").strip().upper()
    title = str(product.get("title") or "")
    author = str(product.get("author") or "")
    publisher = str(product.get("publisher") or "")
    domain = str(product.get("domain") or "")

    current_lang = detect_asin_language(asin, text=title + " " + publisher, domain=domain)
    is_manga = is_manga_title(title, author, publisher)

    # Determine volume number
    vol_num = 1.0
    if series_telemetry and series_telemetry.get("current_volume_number"):
        try:
            vol_num = float(series_telemetry["current_volume_number"])
        except (ValueError, TypeError):
            pass
    else:
        m_vol = re.search(r"\b(?:vol(?:ume)?\.?|band|tomo|book|part|#)\s*([0-9]+(?:\.[0-9]+)?)", title, re.IGNORECASE)
        if m_vol:
            try:
                vol_num = float(m_vol.group(1))
            except ValueError:
                vol_num = 1.0

    series_slug = _normalize_title_key(title)
    if "ranma" in series_slug:
        series_slug = "ranma-1-2"
    elif "invincible" in series_slug:
        series_slug = "invincible"
    elif "walking-dead" in series_slug:
        series_slug = "the-walking-dead"
    elif "solo-leveling" in series_slug:
        series_slug = "solo-leveling"
    elif "one-piece" in series_slug:
        series_slug = "one-piece"
    elif "death-note" in series_slug:
        series_slug = "death-note"
    elif "berserk" in series_slug:
        series_slug = "berserk"
    elif "lore-olympus" in series_slug:
        series_slug = "lore-olympus"
    elif "dungeon-crawler-carl" in series_slug:
        series_slug = "dungeon-crawler-carl"
    elif "saga" in series_slug:
        series_slug = "saga"

    # Known lookup
    editions_map = KNOWN_MULTI_LANGUAGE_EDITIONS.get((series_slug, vol_num)) or {}

    # Target language roster
    targets = [
        {"code": "en", "name": "English", "flag": "🇬🇧", "market": "amazon.com"},
        {"code": "de", "name": "German", "flag": "🇩🇪", "market": "amazon.de"},
        {"code": "es", "name": "Spanish", "flag": "🇪🇸", "market": "amazon.es"},
    ]
    if is_manga:
        targets.append({"code": "ja", "name": "Japanese", "flag": "🇯🇵", "market": "amazon.co.jp"})

    results: List[Dict[str, Any]] = []
    avail_count = 0

    for tgt in targets:
        code = tgt["code"]
        is_cur = (code == current_lang["code"])
        
        target_asin = None
        if is_cur:
            target_asin = asin
            avail = True
        elif code in editions_map:
            target_asin = editions_map[code]
            avail = True
        else:
            avail = False

        if avail:
            avail_count += 1
            results.append({
                "code": code,
                "name": tgt["name"],
                "flag": tgt["flag"],
                "available": True,
                "is_current": is_cur,
                "asin": target_asin,
                "url": f"https://{tgt['market']}/dp/{target_asin}" if target_asin else ""
            })
        else:
            results.append({
                "code": code,
                "name": tgt["name"],
                "flag": tgt["flag"],
                "available": False,
                "is_current": False,
                "asin": None,
                "reason": f"No {tgt['name']} edition cataloged for this title"
            })

    return {
        "current": current_lang,
        "is_manga": is_manga,
        "series_key": f"{series_slug} (vol {vol_num})",
        "available_count": avail_count,
        "total_targets": len(targets),
        "editions": results
    }
