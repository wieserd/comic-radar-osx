"""
Category Multi-Matrix Deep-Dive Analytics Engine
Computes pricing corridors, format packaging anatomy, market concentration,
trope saturation heatmaps, review social proof moats, and cross-category comparisons.
"""
import pandas as pd
import numpy as np
from core.config import CATEGORIES
from engines.analytics import estimate_daily_sales, detect_publisher_category, extract_keywords_and_tropes

def analyze_category_deepdive(category_key: str, items: list, all_category_items: dict = None) -> dict:
    """
    Computes complete 6-dimension deep-dive analytics for a category.
    """
    cat_config = CATEGORIES.get(category_key, {"name": category_key.replace("_", " ").title()})
    cat_name = cat_config.get("name", category_key)

    if not items:
        return {
            "has_data": False,
            "category_key": category_key,
            "category_name": cat_name
        }

    df = pd.DataFrame(items)
    total_books = len(df)

    # -------------------------------------------------------------
    # CARD 1: PRICING CORRIDOR & KDP UNIT ECONOMICS
    # -------------------------------------------------------------
    prices = df[pd.notnull(df["price"])]["price"]
    if not prices.empty:
        p_min = round(float(prices.min()), 2)
        p_max = round(float(prices.max()), 2)
        p25 = round(float(prices.quantile(0.25)), 2)
        p50 = round(float(prices.median()), 2)
        p75 = round(float(prices.quantile(0.75)), 2)
    else:
        p_min, p_max, p25, p50, p75 = 9.99, 29.99, 11.99, 13.99, 17.99

    # Price Brackets Distribution
    b_budget = df[df["price"] < 10.0].shape[0] if not prices.empty else 0
    b_sweetspot = df[(df["price"] >= 10.0) & (df["price"] < 15.0)].shape[0] if not prices.empty else 0
    b_standard = df[(df["price"] >= 15.0) & (df["price"] < 25.0)].shape[0] if not prices.empty else 0
    b_deluxe = df[df["price"] >= 25.0].shape[0] if not prices.empty else 0

    brackets = [
        {"name": "Budget & Impulse (< $10.00)", "count": b_budget, "pct": round((b_budget / total_books) * 100, 1), "ex_price": 7.99, "royalty": 2.50},
        {"name": "Indie Sweetspot ($10.00 – $14.99)", "count": b_sweetspot, "pct": round((b_sweetspot / total_books) * 100, 1), "ex_price": 13.99, "royalty": 4.54},
        {"name": "Standard Trade ($15.00 – $24.99)", "count": b_standard, "pct": round((b_standard / total_books) * 100, 1), "ex_price": 17.99, "royalty": 6.94},
        {"name": "Deluxe & Omnibus ($25.00+)", "count": b_deluxe, "pct": round((b_deluxe / total_books) * 100, 1), "ex_price": 34.99, "royalty": 17.14}
    ]

    pricing_card = {
        "median": p50,
        "p25": p25,
        "p75": p75,
        "min": p_min,
        "max": p_max,
        "brackets": brackets,
        "sweetspot_corridor": f"${p25:.2f} – ${p75:.2f}",
        "strategic_advice": f"Launch Volume 1 at ${p50:.2f} to align with category median while generating healthy KDP margins."
    }

    # -------------------------------------------------------------
    # CARD 2: FORMAT & PACKAGING ANATOMY
    # -------------------------------------------------------------
    format_counts = df[pd.notnull(df["format"]) & (df["format"] != "Unbekannt")]["format"].value_counts()
    dominant_format = format_counts.index[0] if not format_counts.empty else "Paperback"
    dominant_format_pct = round((format_counts.iloc[0] / total_books) * 100, 1) if not format_counts.empty else 60.0

    formats_list = []
    for fmt, cnt in format_counts.items():
        formats_list.append({
            "format": fmt,
            "count": int(cnt),
            "pct": round((cnt / total_books) * 100, 1)
        })

    # Hardcover vs Paperback Price Premium
    hc_prices = df[df["format"].str.contains("Hardcover", case=False, na=False)]["price"].dropna()
    pb_prices = df[df["format"].str.contains("Paperback", case=False, na=False)]["price"].dropna()
    hc_median = float(hc_prices.median()) if not hc_prices.empty else 24.99
    pb_median = float(pb_prices.median()) if not pb_prices.empty else 13.99
    premium_diff = round(max(0.0, hc_median - pb_median), 2)

    format_card = {
        "dominant_format": dominant_format,
        "dominant_pct": dominant_format_pct,
        "breakdown": formats_list,
        "hc_median": hc_median,
        "pb_median": pb_median,
        "hardcover_premium": premium_diff,
        "playbook": f"Paperback drives {dominant_format_pct}% of volume. Hardcovers command a +${premium_diff:.2f} collector premium."
    }

    # -------------------------------------------------------------
    # CARD 3: MARKET CONCENTRATION & INDIE MOAT INDEX
    # -------------------------------------------------------------
    df["pub_category"] = df.apply(lambda r: detect_publisher_category(r.get("title", ""), r.get("author", "")), axis=1)
    indie_mask = df["pub_category"].str.contains("Indie|Creator", case=False, na=False)
    indie_count = df[indie_mask].shape[0]
    indie_pct = round((indie_count / total_books) * 100, 1) if total_books else 0.0

    if indie_pct >= 25.0:
        moat_level = "Low Barrier (High Indie Opportunity)"
        moat_color = "var(--neon-emerald)"
    elif indie_pct >= 12.0:
        moat_level = "Moderate Moat (Viable Indie Niches)"
        moat_color = "var(--neon-cyan)"
    else:
        moat_level = "High Corporate IP Moat"
        moat_color = "var(--neon-pink)"

    # Vulnerable Bestseller Targets in Top 50
    # Books with rating < 4.4 OR reviews_count < 250
    vulnerable_titles = []
    top50 = df[df["rank"] <= 50]
    for _, row in top50.iterrows():
        rev = row.get("reviews_count")
        rat = row.get("rating")
        is_vuln = (pd.notnull(rev) and rev < 250) or (pd.notnull(rat) and rat < 4.4)
        if is_vuln:
            vulnerable_titles.append({
                "rank": int(row["rank"]),
                "asin": str(row.get("asin") or ""),
                "title": str(row.get("title") or "")[:45],
                "author": str(row.get("author") or "Unknown")[:25],
                "price": float(row["price"]) if pd.notnull(row.get("price")) else None,
                "rating": float(rat) if pd.notnull(rat) else 4.0,
                "reviews_count": int(rev) if pd.notnull(rev) else 50,
                "reason": "Low Review Defense" if (pd.notnull(rev) and rev < 250) else "Soft Rating Defense"
            })
        if len(vulnerable_titles) >= 6:
            break

    concentration_card = {
        "indie_count": indie_count,
        "indie_pct": indie_pct,
        "corp_pct": round(100.0 - indie_pct, 1),
        "moat_level": moat_level,
        "moat_color": moat_color,
        "vulnerable_count": len(vulnerable_titles),
        "vulnerable_titles": vulnerable_titles
    }

    # -------------------------------------------------------------
    # CARD 4: TROPE & NARRATIVE SATURATION HEATMAP
    # -------------------------------------------------------------
    kw_df = extract_keywords_and_tropes(df, top_n=15, filter_trademarks=True)
    top_tropes = []
    if not kw_df.empty:
        for _, r in kw_df.head(10).iterrows():
            top_tropes.append({
                "trope": str(r["keyword"]),
                "count": int(r["count"]),
                "pct": round((float(r["count"]) / total_books) * 100, 1)
            })

    # Whitespace pairing suggestions
    t1 = top_tropes[0]["trope"] if len(top_tropes) > 0 else "Adventure"
    t2 = top_tropes[1]["trope"] if len(top_tropes) > 1 else "Romance"
    t3 = top_tropes[2]["trope"] if len(top_tropes) > 2 else "Supernatural"
    t4 = top_tropes[3]["trope"] if len(top_tropes) > 3 else "Comedy"

    whitespace_pairs = [
        {"mashup": f"{t1} + Slice-of-Life", "rationale": f"Leverages core search volume of {t1} while avoiding grimdark fatigue."},
        {"mashup": f"{t2} + {t4}", "rationale": f"High organic reader retention through comedic relief and emotional bonding."}
    ]

    tropes_card = {
        "top_tropes": top_tropes,
        "dominant_trope": t1,
        "whitespace_pairs": whitespace_pairs,
        "saturated_trope": f"{t1} ({top_tropes[0]['pct']}%)" if top_tropes else "None"
    }

    # -------------------------------------------------------------
    # CARD 5: REVIEW VELOCITY & SOCIAL PROOF BARRIER
    # -------------------------------------------------------------
    reviews = df[pd.notnull(df["reviews_count"])]["reviews_count"]
    ratings = df[pd.notnull(df["rating"])]["rating"]

    med_reviews = int(reviews.median()) if not reviews.empty else 450
    avg_rating = round(float(ratings.mean()), 2) if not ratings.empty else 4.65

    if med_reviews < 300:
        barrier_rating = "Low Barrier (Rapid Algorithmic Breakthrough)"
    elif med_reviews < 1500:
        barrier_rating = "Moderate Social Proof Moat"
    else:
        barrier_rating = "High Citadel (> 1,500 Avg Reviews)"

    # Fast-moving breakout outliers: titles in top 30 with under 350 reviews
    breakout_outliers = []
    for _, r in df[df["rank"] <= 40].iterrows():
        rev = r.get("reviews_count")
        if pd.notnull(rev) and rev < 350:
            breakout_outliers.append({
                "rank": int(r["rank"]),
                "asin": str(r.get("asin") or ""),
                "title": str(r.get("title") or "")[:40],
                "reviews_count": int(rev),
                "rating": float(r.get("rating") or 4.5)
            })
        if len(breakout_outliers) >= 4:
            break

    reviews_card = {
        "median_reviews": med_reviews,
        "avg_rating": avg_rating,
        "barrier_rating": barrier_rating,
        "breakout_outliers": breakout_outliers
    }

    # -------------------------------------------------------------
    # CARD 6: CROSS-CATEGORY MULTI-MATRIX
    # -------------------------------------------------------------
    cross_matrix = []
    if all_category_items:
        for c_key, c_items in all_category_items.items():
            if not c_items:
                continue
            c_df = pd.DataFrame(c_items)
            c_prices = c_df[pd.notnull(c_df["price"])]["price"]
            c_med_p = float(c_prices.median()) if not c_prices.empty else 13.99
            c_formats = c_df[pd.notnull(c_df["format"])]["format"].value_counts()
            c_top_fmt = c_formats.index[0] if not c_formats.empty else "Paperback"
            c_indie = c_df[c_df.apply(lambda r: "Indie" in detect_publisher_category(r.get("title", ""), r.get("author", "")), axis=1)].shape[0]
            c_indie_p = round((c_indie / len(c_df)) * 100, 1) if len(c_df) else 0.0

            cat_c_name = CATEGORIES.get(c_key, {}).get("name", c_key.replace("_", " ").title())
            cross_matrix.append({
                "key": c_key,
                "name": cat_c_name,
                "median_price": f"${c_med_p:.2f}",
                "dominant_format": c_top_fmt,
                "indie_share": f"{c_indie_p}%",
                "total_charting": len(c_df)
            })

    return {
        "has_data": True,
        "category_key": category_key,
        "category_name": cat_name,
        "total_books": total_books,
        "pricing_corridor": pricing_card,
        "format_anatomy": format_card,
        "market_concentration": concentration_card,
        "tropes_heatmap": tropes_card,
        "review_velocity": reviews_card,
        "cross_matrix": cross_matrix
    }
