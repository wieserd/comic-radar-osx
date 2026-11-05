"""
Comic Radar OS - Multi-Region Market Intelligence & FX Normalizer
engines/international_market_engine.py

Provides cross-market intelligence, currency normalization (USD, JPY, EUR, GBP, KRW),
international format modeling (Manga, Webtoon, Bande Dessinee, Graphic Novel),
and licensing arbitrage feasibility scoring.
"""

from typing import Any, Dict, List, Optional
from datetime import datetime, timezone

from engines.provenance_model import (
    DataProvenanceEnvelope,
    ProvenancedMetric,
    observed_metric,
    estimated_metric,
    editorial_assessment_metric
)

# Reference Base Foreign Exchange Rates against USD (as of Q4 2026 baseline)
FX_RATES_TO_USD = {
    "USD": 1.0000,
    "JPY": 0.0066,   # ~151 JPY per USD
    "EUR": 1.0850,   # ~0.92 EUR per USD
    "GBP": 1.2950,   # ~0.77 GBP per USD
    "KRW": 0.00073   # ~1,370 KRW per USD
}

# Regional Comic Format Archetypes & Cost/Price Standards
REGIONAL_FORMAT_SPECS = {
    "japan": {
        "tankobon": {
            "name": "Manga Tankōbon (Standard)",
            "trim_size": "B6 (128 x 182 mm) / JIS B6",
            "page_count_typical": 192,
            "color": "Black & White (with 2-4 color tip-in pages)",
            "domestic_currency": "JPY",
            "typical_domestic_msrp": 750,      # ~¥750 JPY
            "us_localized_msrp": 14.99,        # ~$14.99 USD
            "typical_print_cost_usd": 1.95,
            "primary_markets": ["Japan", "North America", "France", "Germany"]
        },
        "bunkoban": {
            "name": "Manga Bunkoban (Pocket Edition)",
            "trim_size": "A6 (105 x 148 mm)",
            "page_count_typical": 320,
            "color": "Black & White",
            "domestic_currency": "JPY",
            "typical_domestic_msrp": 900,
            "us_localized_msrp": 16.99,
            "typical_print_cost_usd": 2.25,
            "primary_markets": ["Japan", "East Asia"]
        }
    },
    "korea": {
        "webtoon_scroll": {
            "name": "Vertical Digital Webtoon (Episode)",
            "trim_size": "Infinite Canvas / 800px width",
            "page_count_typical": 70,          # 60-80 panels/episode
            "color": "Full Digital Color",
            "domestic_currency": "KRW",
            "typical_domestic_msrp": 400,      # ~₩400 (3-4 cookies/coins)
            "us_localized_msrp": 0.50,         # ~$0.50 (5 coins)
            "typical_print_cost_usd": 0.0,
            "primary_markets": ["Korea", "Global Mobile", "North America", "Japan"]
        },
        "webtoon_print": {
            "name": "Webtoon Print Adaptation (Deluxe)",
            "trim_size": "Custom B5 / A5 (150 x 210 mm)",
            "page_count_typical": 280,
            "color": "Full Color Heavy Stock",
            "domestic_currency": "KRW",
            "typical_domestic_msrp": 16500,    # ~₩16,500 KRW
            "us_localized_msrp": 21.99,        # ~$21.99 USD
            "typical_print_cost_usd": 4.60,
            "primary_markets": ["Korea", "North America", "France"]
        }
    },
    "europe": {
        "bande_dessinee": {
            "name": "Franco-Belgian Bande Dessinée (Album)",
            "trim_size": "Standard European A4 (240 x 320 mm Hardcover)",
            "page_count_typical": 56,
            "color": "Full Color Gloss Hardcover",
            "domestic_currency": "EUR",
            "typical_domestic_msrp": 14.50,    # ~€14.50 EUR
            "us_localized_msrp": 18.99,        # ~$18.99 USD
            "typical_print_cost_usd": 3.40,
            "primary_markets": ["France", "Belgium", "Germany", "Italy", "Spain"]
        },
        "integrale": {
            "name": "BD Intégrale / European Omnibus",
            "trim_size": "European A4 / Grand Format Hardcover",
            "page_count_typical": 180,
            "color": "Full Color Hardcover Archive",
            "domestic_currency": "EUR",
            "typical_domestic_msrp": 32.00,    # ~€32.00 EUR
            "us_localized_msrp": 39.99,        # ~$39.99 USD
            "typical_print_cost_usd": 7.20,
            "primary_markets": ["France", "North America Collector Market"]
        }
    },
    "us": {
        "floppy": {
            "name": "US Single Issue Floppy",
            "trim_size": "Standard US Comic (6.625 x 10.187 in)",
            "page_count_typical": 32,
            "color": "Full Color Saddle-Stitch",
            "domestic_currency": "USD",
            "typical_domestic_msrp": 4.99,
            "us_localized_msrp": 4.99,
            "typical_print_cost_usd": 0.85,
            "primary_markets": ["North America", "Direct Comic Shops"]
        },
        "tpb": {
            "name": "Trade Paperback (TPB Collection)",
            "trim_size": "Standard US Trade (6.625 x 10.187 in Perfect Bound)",
            "page_count_typical": 144,
            "color": "Full Color",
            "domestic_currency": "USD",
            "typical_domestic_msrp": 17.99,
            "us_localized_msrp": 17.99,
            "typical_print_cost_usd": 2.65,
            "primary_markets": ["North America", "UK", "Bookstore Market"]
        }
    }
}


def convert_currency(amount: float, from_curr: str, to_curr: str = "USD") -> float:
    """Converts amounts between supported currencies using baseline FX matrices."""
    from_c = from_curr.upper()
    to_c = to_curr.upper()
    if from_c == to_c:
        return round(amount, 2)

    usd_rate_from = FX_RATES_TO_USD.get(from_c, 1.0)
    usd_rate_to = FX_RATES_TO_USD.get(to_c, 1.0)

    amount_in_usd = amount * usd_rate_from
    amount_in_target = amount_in_usd / usd_rate_to
    return round(amount_in_target, 2)


def get_regional_format(region: str, format_key: str) -> Optional[Dict[str, Any]]:
    """Retrieves technical specification for a regional comic format."""
    reg = region.lower()
    fkey = format_key.lower()
    return REGIONAL_FORMAT_SPECS.get(reg, {}).get(fkey)


def evaluate_cross_market_opportunity(
    title: str,
    source_region: str,
    target_region: str = "us",
    source_format: str = "tankobon",
    domestic_price: Optional[float] = None,
    domestic_units_sold: int = 25000,
    genre: str = "Fantasy Romance"
) -> Dict[str, Any]:
    """
    Evaluates cross-market licensing arbitrage, translation/adaptation economics,
    and market feasibility of publishing a foreign comic property in a target market.
    """
    src_reg = source_region.lower()
    tgt_reg = target_region.lower()

    format_spec = get_regional_format(src_reg, source_format)
    if not format_spec:
        # Fallback to general tankobon if unmatched
        format_spec = REGIONAL_FORMAT_SPECS["japan"]["tankobon"]

    curr = format_spec["domestic_currency"]
    base_price = domestic_price if domestic_price is not None else float(format_spec["typical_domestic_msrp"])
    price_in_usd = convert_currency(base_price, curr, "USD")
    target_msrp = float(format_spec["us_localized_msrp"])

    # Pricing Expansion Ratio (e.g. $14.99 US vs $4.95 USD equivalent in Japan)
    pricing_expansion_ratio = round(target_msrp / max(1.0, price_in_usd), 2)

    # Localization Cost Modeling (Translation, Lettering, Touchup)
    typical_pages = format_spec["page_count_typical"]
    translation_cost = typical_pages * 18.0  # $18/page avg
    lettering_cost = typical_pages * 12.0    # $12/page avg
    total_localization_fixed_cost = translation_cost + lettering_cost + 1500.0  # Licensing prep

    # Target Market Absorption Prediction (conservative 12-18% of domestic volume for proven hits)
    expected_us_units = int(domestic_units_sold * 0.16)
    expected_us_units = max(1200, min(150000, expected_us_units))

    unit_print_cost = format_spec["typical_print_cost_usd"]
    distributor_discount = 0.50  # 50% discount to retail bookstores / Diamond / Lunar
    net_revenue_per_unit = (target_msrp * distributor_discount) - unit_print_cost
    projected_net_profit = (expected_us_units * net_revenue_per_unit) - total_localization_fixed_cost

    break_even_units = int(total_localization_fixed_cost / max(0.1, net_revenue_per_unit))

    # Viability Scoring (0-100)
    score = 50.0
    if pricing_expansion_ratio >= 2.0:
        score += 20.0
    elif pricing_expansion_ratio >= 1.5:
        score += 10.0

    if domestic_units_sold >= 20000:
        score += 15.0
    if projected_net_profit > 10000:
        score += 15.0

    score = round(max(0.0, min(100.0, score)), 1)
    tier = "Flagship Import Priority" if score >= 80 else ("Viable Commercial License" if score >= 65 else "Niche / Selective Appeal")

    return {
        "status": "success",
        "title": title,
        "source_market": {
            "region": src_reg.upper(),
            "format": format_spec["name"],
            "currency": curr,
            "domestic_price": base_price,
            "price_in_usd": price_in_usd,
            "domestic_units_sold": domestic_units_sold
        },
        "target_market": {
            "region": tgt_reg.upper(),
            "target_msrp_usd": target_msrp,
            "pricing_expansion_ratio": pricing_expansion_ratio,
            "estimated_target_units": expected_us_units
        },
        "localization_economics": {
            "translation_cost_usd": translation_cost,
            "lettering_cost_usd": lettering_cost,
            "total_fixed_adaptation_cost": total_localization_fixed_cost,
            "unit_print_cost_usd": unit_print_cost,
            "net_revenue_per_unit": round(net_revenue_per_unit, 2),
            "break_even_units": break_even_units,
            "projected_net_profit_usd": round(projected_net_profit, 2)
        },
        "import_viability": {
            "score": score,
            "tier": tier,
            "recommendation": f"Expand via {format_spec['name']} localization at ${target_msrp:.2f} MSRP. Break-even at {break_even_units:,} units."
        },
        "provenance": {
            "source": "Comic Radar International Market Comparison Engine (Suite 09/10)",
            "fx_rates_basis": "Q4 2026 Reference Parity",
            "metric_type": "STATISTICAL_PREDICTION"
        }
    }
