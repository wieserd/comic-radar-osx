"""
Creator Catalog HQ - Diagnostic & Publishing Directives Engine.
Compares personal catalog vs. active category benchmarks.
"""
import math

def audit_personal_portfolio(my_books: list, category_benchmarks: dict = None) -> dict:
    """
    Performs a holistic publishing portfolio audit for personal releases.
    Analyzes Wins, Bottlenecks, Catalog DNA, and formulates prioritized publisher directives.
    """
    from engines.kdp_economics import estimate_daily_sales, calculate_kdp_royalty
    from engines.bsr_sales_model import calculate_empirical_sales_velocity

    if not my_books:
        return {
            "total_titles": 0,
            "summary": "No titles registered in personal catalog yet. Register your ASIN to activate Creator Catalog HQ.",
            "metrics": {
                "avg_price": 0.0,
                "avg_rating": 0.0,
                "avg_reviews": 0,
                "total_daily_units": 0,
                "total_monthly_royalty": 0.0,
                "total_annual_royalty": 0.0,
                "portfolio_health_score": 0,
                "top_performing_asin": None,
                "top_performing_title": None
            },
            "benchmarks": {
                "bench_price": 13.99,
                "bench_reviews": 120,
                "bench_rating": 4.5,
                "bench_bsr": 15000
            },
            "wins": [],
            "bottlenecks": [],
            "vulnerabilities": [],
            "directives": [],
            "read_through_funnel": {
                "stages": [],
                "est_reader_ltv": 0.0,
                "read_through_rate": 0,
                "recommendation": "Add multiple titles to simulate series read-through and reader Lifetime Value (LTV)."
            },
            "catalog_patterns": [],
            "book_audits": []
        }

    bench_price = (category_benchmarks.get("avg_price") if category_benchmarks else 13.99) or 13.99
    bench_reviews = (category_benchmarks.get("avg_reviews") if category_benchmarks else 120) or 120
    bench_rating = (category_benchmarks.get("avg_rating") if category_benchmarks else 4.5) or 4.5
    bench_bsr = (category_benchmarks.get("median_bsr") if category_benchmarks else 15000) or 15000

    prices = []
    ratings = []
    reviews_list = []
    bsr_list = []
    daily_units_total = 0
    monthly_royalty_total = 0.0

    book_audits = []
    global_wins = []
    global_bottlenecks = []
    global_vulnerabilities = []

    for b in my_books:
        asin = b.get("asin", "")
        price = float(b.get("price") or 0.0)
        rating = float(b.get("rating") or 0.0)
        reviews = int(b.get("reviews_count") or 0)
        bsr = int(b.get("bsr_rank") or 15000)

        if price > 0:
            prices.append(price)
        if rating > 0:
            ratings.append(rating)
        reviews_list.append(reviews)
        if bsr > 0:
            bsr_list.append(bsr)

        velocity = calculate_empirical_sales_velocity(bsr, reviews_count=reviews)
        est_daily = int(round(velocity["est_daily_units"]))
        daily_units_total += est_daily
        kdp = calculate_kdp_royalty(price, page_count=160, color_mode="Standard Color", binding="Paperback")
        unit_royalty = kdp.get("royalty_standard", max(0.0, round(price * 0.6 - 4.5, 2)))
        monthly_royalty = round(est_daily * 30 * unit_royalty, 2)
        monthly_royalty_total += monthly_royalty

        b_wins = []
        b_bottlenecks = []

        if 11.99 <= price <= 16.99:
            b_wins.append({
                "type": "price_sweetspot",
                "label": "Optimal Sweetspot Price",
                "detail": f"Priced at ${price:.2f}, right inside Amazon's impulse-buy conversion sweetspot."
            })
        elif 0 < price < 9.99:
            b_bottlenecks.append({
                "type": "underpriced",
                "label": "Margin Leakage",
                "detail": f"Priced at ${price:.2f}; KDP printing costs suppress net author margins."
            })
        elif price > 18.0:
            b_bottlenecks.append({
                "type": "price_friction",
                "label": "Premium Price Friction",
                "detail": f"Priced at ${price:.2f}, above category benchmark (${bench_price:.2f})."
            })

        if rating >= 4.5:
            b_wins.append({
                "type": "high_satisfaction",
                "label": "High Reader Satisfaction",
                "detail": f"Rating of {rating:.1f} ★ outperforms benchmark ({bench_rating:.1f} ★)."
            })
        elif 0 < rating < 4.2:
            b_bottlenecks.append({
                "type": "rating_gap",
                "label": "Reader Sentiment Deficit",
                "detail": f"Rating of {rating:.1f} ★ indicates pacing, cliffhanger or print expectation friction."
            })

        if reviews >= 50:
            b_wins.append({
                "type": "solid_social_proof",
                "label": "Solid Social Proof",
                "detail": f"{reviews} reviews provide sufficient algorithmic ranking momentum."
            })
        elif reviews < 25:
            b_bottlenecks.append({
                "type": "low_social_proof",
                "label": "Low Review Bottleneck",
                "detail": f"Only {reviews} reviews. Titles under 30 reviews convert ~60% weaker on cold traffic."
            })

        # Next milestone calculation
        target_reviews = 50 if reviews < 50 else (100 if reviews < 100 else (250 if reviews < 250 else 500))
        review_progress_pct = min(100, int((reviews / target_reviews) * 100))

        book_audits.append({
            "asin": asin,
            "title": b.get("title", ""),
            "author": b.get("author", ""),
            "cover_url": b.get("image_url", ""),
            "price": price,
            "rating": rating,
            "reviews": reviews,
            "bsr_rank": bsr,
            "est_daily_units": est_daily,
            "est_monthly_royalty": monthly_royalty,
            "unit_royalty": unit_royalty,
            "confidence_pct": velocity["confidence_pct"],
            "confidence_label": velocity["confidence_label"],
            "velocity_tier": velocity["velocity_tier"],
            "velocity_model": velocity,
            "notes": b.get("notes", ""),
            "wins": b_wins,
            "bottlenecks": b_bottlenecks,
            "milestone": {
                "target_reviews": target_reviews,
                "current_reviews": reviews,
                "progress_pct": review_progress_pct,
                "reviews_needed": max(0, target_reviews - reviews)
            }
        })

    avg_price = round(sum(prices) / len(prices), 2) if prices else 0.0
    avg_rating = round(sum(ratings) / len(ratings), 1) if ratings else 0.0
    avg_reviews = round(sum(reviews_list) / len(reviews_list), 0) if reviews_list else 0
    median_bsr = sorted(bsr_list)[len(bsr_list) // 2] if bsr_list else 15000

    sorted_by_revenue = sorted(book_audits, key=lambda x: x["est_monthly_royalty"], reverse=True)
    top_performer = sorted_by_revenue[0] if sorted_by_revenue else None

    # Calculate Portfolio Health Score (0-100)
    health_score = 50
    if avg_rating >= 4.4:
        health_score += 15
    elif avg_rating < 4.0 and avg_rating > 0:
        health_score -= 15
    if 11.5 <= avg_price <= 16.5:
        health_score += 15
    if avg_reviews >= 50:
        health_score += 15
    elif avg_reviews < 25:
        health_score -= 10
    if len(my_books) >= 3:
        health_score += 10
    elif len(my_books) == 1:
        health_score -= 5
    health_score = max(10, min(98, health_score))

    # Global Diagnostic Synthesis
    if avg_rating >= 4.4 and len(ratings) > 0:
        global_wins.append({
            "title": "High Catalog-Wide Reader Satisfaction",
            "desc": f"Average of {avg_rating} ★ proves compelling storytelling, visual readability, and positive word-of-mouth."
        })
    if 11.50 <= avg_price <= 16.50:
        global_wins.append({
            "title": "Calibrated Market Pricing",
            "desc": f"Average price of ${avg_price:.2f} matches Amazon's impulse-buy sweetspot for graphic novels."
        })
    if len(my_books) >= 3:
        global_wins.append({
            "title": "Growing Backlist Depth",
            "desc": f"{len(my_books)} published releases provide multi-volume read-through velocity and cross-pollination."
        })

    if avg_reviews < 35:
        global_bottlenecks.append({
            "title": "Catalog Review Deficit",
            "desc": f"Average of only {avg_reviews:.0f} reviews per title limits organic Amazon A10 chart visibility."
        })
    if len(my_books) == 1:
        global_bottlenecks.append({
            "title": "Single-Title Risk Exposure",
            "desc": "Without follow-up releases, you cannot capture read-through royalties across sequels or boxsets."
        })

    # Vulnerability & whitespace points
    if median_bsr > 50000:
        global_vulnerabilities.append({
            "title": "Organic Algorithmic Inactivity",
            "desc": "Median BSR > 50,000 indicates reliance on sporadic external spikes rather than continuous organic discovery."
        })
    if avg_price > 17.50:
        global_vulnerabilities.append({
            "title": "Cold Reader Entry Barrier",
            "desc": f"Premium price corridor (${avg_price:.2f}) presents friction for readers unfamiliar with your IP."
        })

    # Read-Through & LTV Funnel Simulator
    num_titles = len(my_books)
    avg_unit_royalty = round(sum(b["unit_royalty"] for b in book_audits) / max(1, len(book_audits)), 2)
    
    stages = []
    if num_titles >= 1:
        stages.append({
            "stage": "Volume 1 (Acquisition)",
            "rate_pct": 100,
            "est_royalty_per_reader": avg_unit_royalty,
            "dropoff": "0% (Entry Point)"
        })
    if num_titles >= 2:
        v2_rate = 68
        stages.append({
            "stage": "Volume 2 (Retention)",
            "rate_pct": v2_rate,
            "est_royalty_per_reader": round(avg_unit_royalty * (v2_rate / 100.0), 2),
            "dropoff": "32% Drop-off (Typical Indie Standard)"
        })
    if num_titles >= 3:
        v3_rate = 52
        stages.append({
            "stage": "Volume 3+ / Omnibus (Fan Base)",
            "rate_pct": v3_rate,
            "est_royalty_per_reader": round(avg_unit_royalty * (v3_rate / 100.0), 2),
            "dropoff": "48% Drop-off"
        })

    est_reader_ltv = round(sum(s["est_royalty_per_reader"] for s in stages), 2) if stages else avg_unit_royalty

    funnel_rec = "Release Volume 2 as soon as possible. Multi-volume backlists can withstand 2-3x higher ad costs because LTV covers acquisition." if num_titles < 2 else f"Your {num_titles}-title backlist achieves an estimated ${est_reader_ltv:.2f} LTV per acquired reader."

    # Directives
    directives = []
    if avg_reviews < 40:
        directives.append({
            "priority": "HIGH",
            "badge": "Review Funnel",
            "title": "Deploy Backmatter Review QR-Loop",
            "action": "Include a personal author note with direct review QR code at the end of each print release and run a targeted ARC campaign.",
            "impact": "+45% Review Velocity"
        })

    if num_titles < 3:
        t_name = top_performer['title'][:32] if top_performer else "Volume 1"
        directives.append({
            "priority": "HIGH",
            "badge": "Catalog Scale",
            "title": "Accelerate Sequel Pipeline for Read-Through",
            "action": f"Use top performer '{t_name}...' as entry point; readers of Vol 1 typically purchase sequels at full margin.",
            "impact": "+70% Read-Through LTV"
        })
    else:
        directives.append({
            "priority": "MEDIUM",
            "badge": "Boxset Synergy",
            "title": "Bundle Omnibus Deluxe Edition",
            "action": f"Combine your {num_titles} volumes into a special deluxe omnibus at a $24.99 price point for higher per-copy royalties.",
            "impact": "Higher AOV & Margins"
        })

    directives.append({
        "priority": "MEDIUM",
        "badge": "Amazon Ads",
        "title": "Target Competitor Weak Points",
        "action": "Target competing category bestsellers with lower ratings (<4.2 ★) or premium price barriers (> $18.00) directly in Amazon Ads.",
        "impact": "Efficient Cost-Per-Click"
    })

    directives.append({
        "priority": "LOW",
        "badge": "KDP Optimization",
        "title": "A/B Test 7 KDP Backend Keywords",
        "action": "Refresh your 7 KDP search phrases using keyword gems extracted from ASIN Intelligence Lab.",
        "impact": "Organic Search Lift"
    })

    return {
        "total_titles": len(my_books),
        "metrics": {
            "avg_price": avg_price,
            "avg_rating": avg_rating,
            "avg_reviews": int(avg_reviews),
            "median_bsr": median_bsr,
            "total_daily_units": daily_units_total,
            "total_monthly_royalty": round(monthly_royalty_total, 2),
            "total_annual_royalty": round(monthly_royalty_total * 12, 2),
            "portfolio_health_score": health_score,
            "top_performing_asin": top_performer["asin"] if top_performer else None,
            "top_performing_title": top_performer["title"] if top_performer else None
        },
        "benchmarks": {
            "bench_price": round(bench_price, 2),
            "bench_reviews": int(bench_reviews),
            "bench_rating": round(bench_rating, 1),
            "bench_bsr": int(bench_bsr)
        },
        "wins": global_wins,
        "bottlenecks": global_bottlenecks,
        "vulnerabilities": global_vulnerabilities,
        "directives": directives,
        "read_through_funnel": {
            "stages": stages,
            "est_reader_ltv": est_reader_ltv,
            "read_through_rate": 68 if num_titles >= 2 else 0,
            "recommendation": funnel_rec
        },
        "book_audits": book_audits
    }
