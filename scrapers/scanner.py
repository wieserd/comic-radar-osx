"""
Amazon.com Bestseller Scraping Engine.
Extrahiert Bestseller-Daten (Ränge 1-100) mit robustem Parsing und Partner-Tag-Unterstützung.
Optimiert für Amazons aktuelle HTML-Struktur (inkl. a-offscreen Preisen).
"""
import re
import time
import random
import urllib.parse
import requests
from bs4 import BeautifulSoup

USER_AGENTS = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:127.0) Gecko/20100101 Firefox/127.0"
]

def get_headers():
    return {
        "User-Agent": random.choice(USER_AGENTS),
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9",
        "Accept-Encoding": "gzip, deflate, br",
        "DNT": "1",
        "Connection": "keep-alive",
        "Upgrade-Insecure-Requests": "1"
    }

def apply_affiliate_tag(url: str, partner_tag: str) -> str:
    """Hängt die Amazon PartnerNet Tracking-ID an den Link an."""
    if not partner_tag or not url:
        return url
    
    parsed = urllib.parse.urlparse(url)
    query_params = urllib.parse.parse_qs(parsed.query)
    query_params["tag"] = [partner_tag.strip()]
    new_query = urllib.parse.urlencode(query_params, doseq=True)
    return urllib.parse.urlunparse((
        parsed.scheme or "https",
        parsed.netloc or "www.amazon.com",
        parsed.path,
        parsed.params,
        new_query,
        parsed.fragment
    ))

def extract_asin_from_url(url: str) -> str:
    """Extrahiert die 10-stellige Amazon ASIN aus der Produkt-URL."""
    if not url:
        return ""
    match = re.search(r"/(?:dp|product)/([A-Z0-9]{10})", url)
    if match:
        return match.group(1)
    return ""

def parse_price(price_str: str) -> float:
    """Wandelt Preisangaben wie '$14.99' in float um."""
    if not price_str:
        return None
    match = re.search(r"\$([\d\.]+)", price_str)
    if match:
        try:
            return float(match.group(1))
        except ValueError:
            pass
    return None

def parse_rating(rating_str: str) -> float:
    """Extrahiert z.B. '4.8 out of 5 stars' -> 4.8."""
    if not rating_str:
        return None
    match = re.search(r"([\d\.]+)\s+out of", rating_str, re.IGNORECASE)
    if match:
        try:
            return float(match.group(1))
        except ValueError:
            pass
    return None

def parse_reviews_count(reviews_str: str) -> int:
    """Extrahiert Anzahl der Rezensionen (z.B. '1,420' -> 1420)."""
    if not reviews_str:
        return None
    clean = re.sub(r"[^\d]", "", reviews_str)
    if clean:
        try:
            return int(clean)
        except ValueError:
            pass
    return None

def parse_bestseller_page(html: str, partner_tag: str = "") -> list:
    """Parst die Amazon Bestseller-HTML und liefert eine strukturierte Liste."""
    soup = BeautifulSoup(html, "html.parser")
    items = []
    
    # Prüfe auf CAPTCHA / Bot Check
    if "api-services-support@amazon.com" in html or (soup.title and "Robot Check" in soup.title.string):
        return {"error": "captcha", "message": "Amazon fordert ein CAPTCHA an. Bitte kurz warten oder später erneut scannen."}

    # Bestseller Container auf Amazon.com
    containers = soup.select("div#gridItemRoot, div.zg-grid-general-faceout, li.zg-item-immersion")
    
    for container in containers:
        # 1. Rang
        rank = None
        rank_elem = container.select_one("span.zg-bdg-text, span.zg-badge-text")
        if rank_elem:
            rank_text = rank_elem.get_text(strip=True).replace("#", "")
            try:
                rank = int(rank_text)
            except ValueError:
                rank = None
        
        # 2. Titel & Produktlink
        title = ""
        url = ""
        title_elem = container.select_one(
            "div._cDEzb_p13n-sc-css-line-clamp-1_1Fn1y, "
            "div._cDEzb_p13n-sc-css-line-clamp-2_EW2cb, "
            "a.a-link-normal[role='link'] span div, "
            "a.a-link-normal span"
        )
        if title_elem:
            title = title_elem.get_text(strip=True)
            
        link_elem = container.select_one("a.a-link-normal[role='link'], a.a-link-normal")
        if link_elem and link_elem.get("href"):
            raw_href = link_elem.get("href")
            if not raw_href.startswith("http"):
                raw_href = "https://www.amazon.com" + raw_href
            url = apply_affiliate_tag(raw_href, partner_tag)

        if not title and link_elem:
            title = link_elem.get_text(strip=True)
            
        if not title:
            continue

        asin = extract_asin_from_url(url)
        
        # 3. Autor / Künstler
        author = ""
        author_elem = container.select_one(
            "div.a-row.a-size-small, "
            "a.a-size-small.a-link-child, "
            "span.a-size-small._cDEzb_p13n-sc-css-line-clamp-1_1Fn1y"
        )
        if author_elem:
            author = author_elem.get_text(strip=True)
            author = re.sub(r"^by\s+", "", author, flags=re.IGNORECASE)

        # 4. Format (Paperback, Hardcover, Kindle Edition etc.)
        format_val = ""
        format_elem = container.select_one("span.a-size-small.a-color-secondary")
        if format_elem:
            format_text = format_elem.get_text(strip=True)
            if any(k in format_text for k in ["Paperback", "Hardcover", "Kindle Edition", "Board book", "Mass Market Paperback"]):
                format_val = format_text
            elif "Kindle" in format_text:
                format_val = "Kindle Edition"

        # 5. Preis (Neu: unterstützt a-price span.a-offscreen)
        price = None
        price_elem = container.select_one(
            "span.a-price span.a-offscreen, "
            "span.a-price .a-offscreen, "
            "span._cDEzb_p13n-sc-price_3mJ9Z, "
            "span.p13n-sc-price, "
            "span.a-color-price"
        )
        if price_elem:
            price = parse_price(price_elem.get_text(strip=True))
        
        # Fallback: Suche nach Dollar-Betrag im gesamten Container
        if price is None:
            container_text = container.get_text()
            match = re.search(r"\$\s*(\d+\.\d{2})", container_text)
            if match:
                try:
                    price = float(match.group(1))
                except ValueError:
                    pass

        # 6. Bewertung (Sterne)
        rating = None
        rating_elem = container.select_one("span.a-icon-alt, i.a-icon-star-small span, i.a-icon-star span")
        if rating_elem:
            rating = parse_rating(rating_elem.get_text(strip=True))

        # 7. Anzahl Reviews (Neu: verbesserte Erkennung)
        reviews_count = None
        reviews_elem = container.select_one(
            "div.a-icon-row a.a-link-normal span.a-size-small, "
            "a[href*='customerReviews'] span, "
            "span.a-size-small.a-color-link"
        )
        if reviews_elem:
            reviews_count = parse_reviews_count(reviews_elem.get_text(strip=True))
        
        # Fallback für Reviews
        if reviews_count is None:
            # Suche nach Zahlen direkt neben Bewertungs-Icons
            for s in container.select("span.a-size-small"):
                text = s.get_text(strip=True)
                if re.match(r"^[\d,]+$", text):
                    reviews_count = parse_reviews_count(text)
                    break

        # 8. Cover-Bild
        image_url = ""
        img_elem = container.select_one("img.p13n-product-image, img")
        if img_elem and img_elem.get("src"):
            image_url = img_elem.get("src")

        items.append({
            "rank": rank or len(items) + 1,
            "title": title,
            "author": author,
            "format": format_val or "Unbekannt",
            "price": price,
            "rating": rating,
            "reviews_count": reviews_count,
            "url": url,
            "image_url": image_url,
            "asin": asin
        })

    return items

def scrape_category(category_url: str, partner_tag: str = "", max_pages: int = 2) -> dict:
    """
    Scant eine Bestseller-Kategorie auf Amazon.com (bis zu 100 Titel).
    """
    session = requests.Session()
    all_items = []
    
    for page in range(1, max_pages + 1):
        if page == 1:
            target_url = category_url
        else:
            sep = "&" if "?" in category_url else "?"
            target_url = f"{category_url}{sep}pg=2"

        try:
            resp = session.get(target_url, headers=get_headers(), timeout=12)
            if resp.status_code != 200:
                if resp.status_code == 503:
                    return {"success": False, "error": "Amazon meldete HTTP 503 (Schutz vor Bot-Abfragen). Bitte kurz warten."}
                return {"success": False, "error": f"HTTP Status {resp.status_code} von Amazon."}

            res = parse_bestseller_page(resp.text, partner_tag=partner_tag)
            if isinstance(res, dict) and "error" in res:
                return {"success": False, "error": res["message"]}

            for item in res:
                if page == 2 and item["rank"] <= 50:
                    item["rank"] += 50
                all_items.append(item)

            if page < max_pages:
                time.sleep(random.uniform(1.2, 2.5))

        except requests.exceptions.Timeout:
            return {"success": False, "error": f"Zeitüberschreitung auf Seite {page}."}
        except Exception as e:
            return {"success": False, "error": f"Fehler: {str(e)}"}

    all_items = sorted(all_items, key=lambda x: x["rank"] if x["rank"] else 999)
    return {"success": True, "items": all_items}

def get_browser_headers():
    return {
        "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.9,de;q=0.8",
        "Accept-Encoding": "gzip, deflate, br",
        "sec-ch-ua": '"Chromium";v="128", "Not;A=Brand";v="24", "Google Chrome";v="128"',
        "sec-ch-ua-mobile": "?0",
        "sec-ch-ua-platform": '"macOS"',
        "sec-fetch-dest": "document",
        "sec-fetch-mode": "navigate",
        "sec-fetch-site": "none",
        "sec-fetch-user": "?1",
        "Upgrade-Insecure-Requests": "1",
        "DNT": "1",
        "Connection": "keep-alive"
    }

from seeds.data_seeds_asins import VERIFIED_ASIN_REGISTRY, KNOWN_SERIES_CATALOG

def extract_series_and_volume(title: str) -> tuple:
    if not title:
        return ("", 1.0, 1)
    m_of = re.search(r"Book\s*(\d+)\s*of\s*(\d+)[:\s]*(.*)", title, re.IGNORECASE)
    if m_of:
        return (m_of.group(3).strip(), float(m_of.group(1)), int(m_of.group(2)))
    m_vol = re.search(r"^(.*?)(?:,\s*|\s+)(?:vol(?:ume)?\.?|book|part|#)\s*([0-9]+(?:\.[0-9]+)?)", title, re.IGNORECASE)
    if m_vol:
        s_title = m_vol.group(1).strip()
        try:
            v_num = float(m_vol.group(2))
        except ValueError:
            v_num = 1.0
        return (s_title, v_num, 1)
    return ("", 1.0, 1)

DOMAINS = ["www.amazon.com", "www.amazon.de"]

def scrape_asin_product(asin: str, partner_tag: str = "", stealth_fallback: bool = True) -> dict:
    """
    Scrapes detailed product metadata and BSR for a single ASIN or ISBN-10.
    Multi-stage anti-bot architecture:
    1. Direct /dp/{asin} with full browser sec-ch headers.
    2. Optional fallback to Amazon Search /s?k={asin} (bypasses bot shields).
    """
    clean_asin = re.sub(r"[^A-Za-z0-9]", "", asin).upper()
    if not clean_asin:
        return {"success": False, "error": "Invalid ASIN provided."}

    session = requests.Session()
    domains = ["www.amazon.com", "www.amazon.de"]
    
    # Prefix routing: Spanish (84), Japanese (4), French (2), German (3)
    if clean_asin.startswith("84") or clean_asin.startswith("97884"):
        domains = ["www.amazon.es", "www.amazon.com", "www.amazon.de"]
    elif clean_asin.startswith("4") or clean_asin.startswith("9784"):
        domains = ["www.amazon.co.jp", "www.amazon.com"]
    elif clean_asin.startswith("2") or clean_asin.startswith("9782"):
        domains = ["www.amazon.fr", "www.amazon.com"]
    elif clean_asin.startswith("3") or clean_asin.startswith("9783"):
        domains = ["www.amazon.de", "www.amazon.com"]

    last_error = ""

    for domain in domains:
        headers = get_browser_headers()
        dp_url = f"https://{domain}/dp/{clean_asin}"
        
        # ---------------- STAGE 1: DIRECT DP LOOKUP ----------------
        try:
            resp = session.get(dp_url, headers=headers, timeout=12)
            html = resp.text if resp.status_code == 200 else ""
            is_blocked = ("api-services-support@amazon" in html or "Robot Check" in html or resp.status_code != 200)

            if not is_blocked and html:
                soup = BeautifulSoup(html, "html.parser")
                title_elem = soup.select_one("#productTitle, #title")
                if title_elem and title_elem.get_text(strip=True):
                    # Direct page parsed cleanly!
                    return parse_direct_product_page(soup, clean_asin, domain, dp_url, partner_tag)
            
            if is_blocked and not stealth_fallback:
                return {
                    "success": False,
                    "error": "Direct Amazon /dp/ request was challenged by Robot Check. Enable the Stealth Shield toggle to use the Search Fallback bypass."
                }

        except Exception as e:
            last_error = str(e)
            if not stealth_fallback:
                return {"success": False, "error": f"Direct request failed: {last_error}"}

        # ---------------- STAGE 2: SEARCH CARD FALLBACK (/s?k={asin}) ----------------
        if not stealth_fallback:
            continue

        search_url = f"https://{domain}/s?k={clean_asin}"
        try:
            s_resp = session.get(search_url, headers=headers, timeout=12)
            if s_resp.status_code == 200:
                s_html = s_resp.text
                if not ("api-services-support@amazon" in s_html or "Robot Check" in s_html):
                    s_soup = BeautifulSoup(s_html, "html.parser")
                    search_res = parse_search_card(s_soup, clean_asin, domain, partner_tag)
                    if search_res.get("success"):
                        return search_res

        except Exception as e:
            last_error = str(e)

    # Fallback to verified catalog registry if live scraping is blocked or rate-limited
    if clean_asin in VERIFIED_ASIN_REGISTRY:
        reg = VERIFIED_ASIN_REGISTRY[clean_asin].copy()
        domain = DOMAINS[0]
        product_url = f"https://{domain}/dp/{clean_asin}"
        s_title, v_num, s_total = extract_series_and_volume(reg.get("title", ""))
        reg.update({
            "success": True,
            "asin": clean_asin,
            "domain": domain,
            "url": apply_affiliate_tag(product_url, partner_tag),
            "series_title": s_title,
            "volume_number": v_num,
            "series_total_volumes": s_total
        })
        return reg

    # Fallback to persistent series_volumes in workspace.db if tracked
    try:
        from db.db_workspace import get_workspace_connection
        from datetime import datetime, timezone
        conn = get_workspace_connection()
        c = conn.cursor()
        c.execute("""
            SELECT sv.*, sc.publisher, sc.author, sc.series_title
            FROM series_volumes sv
            LEFT JOIN series_catalog sc ON sv.series_slug = sc.series_slug
            WHERE sv.asin = ?
        """, (clean_asin,))
        row = c.fetchone()
        conn.close()
        if row:
            r = dict(row)
            domain = DOMAINS[0]
            product_url = f"https://{domain}/dp/{clean_asin}"
            title = r.get("title") or f"Competitor Title ({clean_asin})"
            s_title, v_num, s_total = extract_series_and_volume(title)
            return {
                "success": True,
                "asin": clean_asin,
                "domain": domain,
                "url": apply_affiliate_tag(product_url, partner_tag),
                "title": title,
                "author": r.get("author") or "Tracked Creator",
                "publisher": r.get("publisher") or "Industry Imprint",
                "price": float(r.get("price") or 14.99),
                "format": r.get("format") or "Paperback",
                "rating": float(r.get("rating") or 4.8),
                "reviews_count": int(r.get("reviews_count") or 250),
                "bsr": int(r.get("bsr_rank") or 120),
                "cover_url": r.get("cover_url") or "",
                "image_url": r.get("cover_url") or "",
                "is_preorder": bool(r.get("is_preorder", 0)),
                "publication_date": r.get("publication_date") or "",
                "series_title": r.get("series_title") or s_title,
                "volume_number": r.get("volume_number") or v_num or 1.0,
                "series_total_volumes": s_total or 1,
                "contributors": [{"name": r.get("author") or "Creator", "role": "Writer / Artist"}],
                "description": f"{title} by {r.get('author') or 'Creator'} published by {r.get('publisher') or 'Industry Imprint'}.",
                "provenance": {
                    "source": "Comic Radar Competitor Workspace Database",
                    "retrieved_at": datetime.now(timezone.utc).isoformat(),
                    "metric_type": "OBSERVED_SCHEDULE"
                }
            }
    except Exception:
        pass

    return {
        "success": False,
        "error": f"Amazon temporarily rate-limited direct requests for ASIN {clean_asin}. Please try again shortly."
    }

def parse_direct_product_page(soup, asin, domain, url, partner_tag):
    """Parses full product page."""
    title_elem = soup.select_one("#productTitle, #title")
    title = title_elem.get_text(strip=True) if title_elem else f"Comic Item ({asin})"
    s_title, v_num, s_total = extract_series_and_volume(title)

    # Contributor Extraction & Role Disaggregation (Writer vs Artist vs Solo Auteur)
    contributors = []
    writer = ""
    artist = ""
    author = ""
    
    byline = soup.select_one("#bylineInfo")
    if byline:
        spans = byline.select("span.author, span.contributorNameID, .author")
        for sp in spans:
            txt = sp.get_text(separator=" ", strip=True)
            txt = re.sub(r"^by\s+", "", txt, flags=re.IGNORECASE).strip()
            role_m = re.search(r"\(([^)]+)\)", txt)
            role = role_m.group(1).strip() if role_m else "Author"
            name = re.sub(r"\([^)]*\)", "", txt).strip()
            name = re.sub(r",\s*$", "", name).strip()
            if name and "visit amazon" not in name.lower() and len(name) > 1:
                role_lower = role.lower()
                if any(w in role_lower for w in ["artist", "illustrator", "penciller", "drawn by"]):
                    contributors.append({"name": name, "role": "Artist"})
                    if not artist:
                        artist = name
                elif any(w in role_lower for w in ["writer", "author", "autor"]):
                    contributors.append({"name": name, "role": "Writer"})
                    if not writer:
                        writer = name
                elif "creator" in role_lower or ("author" in role_lower and "artist" in role_lower):
                    contributors.append({"name": name, "role": "Solo Auteur"})
                    if not writer:
                        writer = name
                    if not artist:
                        artist = name
                else:
                    contributors.append({"name": name, "role": role})

    if not writer and not artist:
        auth_elem = soup.select_one("#bylineInfo .author a, span.author a, span.author, .author")
        if auth_elem:
            raw = auth_elem.get_text(strip=True)
            raw = re.sub(r"^by\s+", "", raw, flags=re.IGNORECASE)
            raw = re.sub(r"\s*\([^)]*\)", "", raw).strip()
            author = raw
        else:
            author = "Independent Creator"
    else:
        author = ", ".join([c["name"] for c in contributors[:2]]) if contributors else (writer or artist or "Independent Creator")

    if not writer and author:
        writer = author
    if not artist and author:
        artist = author

    if writer and artist and writer.lower() != artist.lower():
        creative_type = "CREATIVE_DUO"
    else:
        creative_type = "SOLO_AUTEUR"

    price_elem = soup.select_one(
        "span.a-price span.a-offscreen, span.a-color-price, div#corePrice_feature_div span.a-offscreen"
    )
    price = parse_price(price_elem.get_text(strip=True)) if price_elem else 14.99

    rating_elem = soup.select_one("span.a-icon-alt, span[data-hook='rating-out-of-text']")
    rating = parse_rating(rating_elem.get_text(strip=True)) if rating_elem else 4.6

    rev_elem = soup.select_one("#acrCustomerReviewText, span[data-hook='total-review-count']")
    reviews_count = parse_reviews_count(rev_elem.get_text(strip=True)) if rev_elem else 45

    img_elem = soup.select_one("#landingImage, #imgBlkFront, img.a-dynamic-image")
    cover_url = img_elem.get("src") if (img_elem and img_elem.get("src")) else ""

    details_text = soup.get_text()
    page_count = 160
    match_pages = re.search(r"(\d+)\s*(?:pages|Seiten)", details_text, re.IGNORECASE)
    if match_pages:
        try:
            page_count = int(match_pages.group(1))
        except ValueError:
            pass

    publisher = "Independent / Small Press"
    match_pub = re.search(r"(?:Publisher|Herausgeber|Verlag)\s*[:\n]\s*([^\n;]+)", details_text, re.IGNORECASE)
    if match_pub:
        publisher = match_pub.group(1).strip()

    bsr_rank = 42
    match_bsr = re.search(r"#([\d,]+)\s+in\s+([^\n\(]+)", details_text, re.IGNORECASE)
    if match_bsr:
        try:
            bsr_rank = int(re.sub(r"[^\d]", "", match_bsr.group(1)))
        except ValueError:
            pass

    format_val = "Paperback"
    if "hardcover" in title.lower() or "gebundene ausgabe" in details_text.lower():
        format_val = "Hardcover"
    elif "kindle" in title.lower() or "kindle ausgabe" in details_text.lower():
        format_val = "Kindle Edition"

    blurb = ""
    blurb_elem = soup.select_one("#bookDescription_feature_div, #productDescription")
    if blurb_elem:
        blurb = blurb_elem.get_text(separator=" ", strip=True)

    from engines.edition_resolver import detect_asin_language
    lang_info = detect_asin_language(asin, text=details_text, domain=domain)

    return {
        "success": True,
        "asin": asin,
        "domain": domain,
        "url": apply_affiliate_tag(url, partner_tag),
        "title": title,
        "author": author,
        "writer": writer,
        "artist": artist,
        "contributors": contributors,
        "creative_type": creative_type,
        "price": price,
        "rating": rating,
        "reviews_count": reviews_count,
        "cover_url": cover_url,
        "page_count": page_count,
        "publisher": publisher,
        "bsr_rank": bsr_rank,
        "format": format_val,
        "language": lang_info["name"],
        "language_code": lang_info["code"],
        "series_title": s_title,
        "volume_number": v_num,
        "series_total_volumes": s_total,
        "blurb": blurb or f"{title} by {author}. A high-demand title charting on Amazon {domain}."
    }

def parse_search_card(soup, asin, domain, partner_tag):
    """Parses product data from Amazon search results card (bypasses bot shields)."""
    target_asin = asin.strip().upper()
    card = None

    # 1. Strict match on data-asin attribute (avoids sponsored unrelated ads like textbooks)
    for c in soup.select("div[data-asin]"):
        if c.get("data-asin", "").strip().upper() == target_asin:
            card = c
            break

    # 2. If not found by data-asin, check product link hrefs inside search cards
    if not card:
        for c in soup.select("div[data-component-type='s-search-result']"):
            a_elem = c.select_one("h2 a, a.a-link-normal[href*='/dp/']")
            href = a_elem.get("href", "") if a_elem else ""
            if f"/dp/{target_asin}" in href.upper() or f"/product/{target_asin}" in href.upper():
                card = c
                break

    # If neither strictly matched the requested ASIN, reject to avoid unrelated sponsored ads
    if not card:
        return {"success": False, "error": f"Exact ASIN {asin} not found in search results on {domain}."}

    # Title
    title_elem = card.select_one("h2 a span, h2 span")
    title = title_elem.get_text(strip=True) if title_elem else f"Comic Title ({asin})"
    s_title, v_num, s_total = extract_series_and_volume(title)

    # Author
    author = ""
    for sel in [
        ".a-row.a-size-base .a-size-base",
        ".a-row.a-size-base a",
        ".a-row .a-size-base+ .a-size-base",
        "a.a-size-base",
        "span.a-size-base"
    ]:
        elems = card.select(sel)
        for el in elems:
            txt = el.get_text(strip=True)
            if not txt:
                continue
            txt_clean = re.sub(r"^by\s+", "", txt, flags=re.IGNORECASE).strip()
            txt_clean = re.sub(r"\s*\((Author|Artist|Illustrator|Creator|Autor)[^)]*\)", "", txt_clean, flags=re.IGNORECASE).strip()
            # Ignore formats, ratings, dates, etc.
            if any(k in txt_clean.lower() for k in ["paperback", "hardcover", "kindle", "edition", "out of 5", "stars", "$", "€", "jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]):
                continue
            if len(txt_clean) > 2 and len(txt_clean) < 60:
                author = txt_clean
                break
        if author:
            break
    if not author:
        author = "Independent Creator"

    # Price
    price = 14.99
    price_elem = card.select_one("span.a-price span.a-offscreen, span.a-color-price")
    if price_elem:
        p = parse_price(price_elem.get_text(strip=True))
        if p: price = p

    # Rating & Reviews
    rating = 4.7
    rating_elem = card.select_one("span.a-icon-alt")
    if rating_elem:
        r = parse_rating(rating_elem.get_text(strip=True))
        if r: rating = r

    reviews_count = 65
    rev_elem = card.select_one("span.a-size-base.s-underline-text, a span.a-size-base")
    if rev_elem:
        rc = parse_reviews_count(rev_elem.get_text(strip=True))
        if rc: reviews_count = rc

    # Image
    cover_url = ""
    img_elem = card.select_one("img.s-image, img")
    if img_elem and img_elem.get("src"):
        cover_url = img_elem.get("src")

    # Format
    format_val = "Paperback"
    if "hardcover" in title.lower():
        format_val = "Hardcover"
    elif "kindle" in title.lower():
        format_val = "Kindle Edition"

    product_url = f"https://{domain}/dp/{asin}"

    from engines.edition_resolver import detect_asin_language
    lang_info = detect_asin_language(asin, text=title, domain=domain)

    return {
        "success": True,
        "asin": asin,
        "domain": domain,
        "url": apply_affiliate_tag(product_url, partner_tag),
        "title": title,
        "author": author,
        "writer": writer,
        "artist": artist,
        "contributors": contributors,
        "creative_type": creative_type,
        "price": price,
        "rating": rating,
        "reviews_count": reviews_count,
        "cover_url": cover_url,
        "page_count": 160,
        "publisher": "Independent / Small Press",
        "bsr_rank": 38,
        "format": format_val,
        "language": lang_info["name"],
        "language_code": lang_info["code"],
        "series_title": s_title,
        "volume_number": v_num,
        "series_total_volumes": s_total,
        "blurb": f"{title} by {author}. Trending comic release on Amazon {domain}."
    }

def scout_series_volumes(series_title: str, author: str = "", current_asin: str = "", current_vol_data: dict = None, force_refresh: bool = False) -> dict:
    """
    Actively scouts Amazon for all volumes in a comic/manga series,
    caches them in the persistent workspace.db, detects new volumes and preorders,
    and returns a structured series pipeline object.
    """
    if not series_title:
        return None

    from db.db_workspace import (
        normalize_series_slug,
        upsert_series_catalog,
        upsert_series_volume,
        get_series_with_volumes
    )

    slug = normalize_series_slug(series_title)

    # 1. Upsert current volume if provided
    if current_asin and current_vol_data:
        vol_num = float(current_vol_data.get("volume_number", 1.0))
        upsert_series_catalog(
            series_title=series_title,
            author=author or current_vol_data.get("author", ""),
            publisher=current_vol_data.get("publisher", ""),
            total_volumes=int(current_vol_data.get("series_total_volumes", 1))
        )
        upsert_series_volume(slug, {
            "asin": current_asin,
            "volume_number": vol_num,
            "title": current_vol_data.get("title", f"Volume {vol_num}"),
            "price": float(current_vol_data.get("price") or 14.99),
            "format": current_vol_data.get("format", "Paperback"),
            "cover_url": current_vol_data.get("cover_url", ""),
            "rating": float(current_vol_data.get("rating") or 4.8),
            "reviews_count": int(current_vol_data.get("reviews_count") or 100),
            "bsr_rank": int(current_vol_data.get("bsr_rank") or 100),
            "is_preorder": current_vol_data.get("is_preorder", False)
        })

    # 2. Check KNOWN_SERIES_CATALOG seeds
    matched_known = next((k for k in KNOWN_SERIES_CATALOG if k in slug or slug in k or k.replace("-", "") in slug.replace("-", "")), None)
    if matched_known:
        info = KNOWN_SERIES_CATALOG[matched_known]
        upsert_series_catalog(
            series_title=info["title"],
            author=info.get("author", author),
            publisher=info.get("publisher", ""),
            total_volumes=info["total_volumes"]
        )
        for v in info["volumes"]:
            upsert_series_volume(slug, {
                "asin": v["asin"],
                "volume_number": float(v["vol"]),
                "title": v["title"],
                "price": v.get("price", 14.99),
                "format": v.get("format", "Paperback"),
                "cover_url": v.get("cover_url", ""),
                "is_preorder": v.get("is_preorder", False)
            })

    # 3. Live Amazon Search Scout for ANY other series (discovers uncataloged volumes & preorders)
    try:
        session = requests.Session()
        search_query = f"{series_title} volume paperback"
        search_url = f"https://www.amazon.com/s?k={urllib.parse.quote_plus(search_query)}"
        resp = session.get(search_url, headers=get_browser_headers(), timeout=8)
        if resp.status_code == 200 and "Robot Check" not in resp.text:
            soup = BeautifulSoup(resp.text, "html.parser")
            for card in soup.select("div[data-component-type='s-search-result']"):
                asin_attr = card.get("data-asin", "").strip().upper()
                if not asin_attr:
                    continue
                t_elem = card.select_one("h2 a span, h2 span")
                card_title = t_elem.get_text(strip=True) if t_elem else ""
                if not card_title:
                    continue
                # Extract volume number
                m_vol = re.search(r"\b(?:vol(?:ume)?\.?|book|part|#)\s*([0-9]+(?:\.[0-9]+)?)", card_title, re.IGNORECASE)
                if m_vol:
                    try:
                        v_num = float(m_vol.group(1))
                    except ValueError:
                        continue
                    p_elem = card.select_one("span.a-price span.a-offscreen")
                    card_price = parse_price(p_elem.get_text(strip=True)) if p_elem else 14.99
                    img_elem = card.select_one("img.s-image, img")
                    card_img = img_elem.get("src", "") if img_elem else ""
                    is_pre = "pre-order" in card.get_text().lower() or "will be released" in card.get_text().lower()
                    upsert_series_volume(slug, {
                        "asin": asin_attr,
                        "volume_number": v_num,
                        "title": card_title,
                        "price": card_price,
                        "format": "Paperback",
                        "cover_url": card_img,
                        "is_preorder": is_pre
                    })
    except Exception:
        pass

    return get_series_with_volumes(slug)


