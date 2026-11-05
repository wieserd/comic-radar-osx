"""
Comic Radar OS - Creative Assets: Universal Search & Tag Aggregation Router
server/routes/creative/search.py
"""

from fastapi import APIRouter, HTTPException, Query
from typing import Optional

from engines.screentone_generator import SCREENTONE_CATALOG
from db.db_screentones import (
    get_assets_connection,
    get_screentone_presets,
    get_uploaded_svgs,
    get_uploaded_backgrounds,
    get_screentone_tag_cloud,
)

router = APIRouter()


@router.get("/tags")
async def get_all_tags():
    """
    Returns aggregated tag cloud across built-in patterns, custom presets,
    and user-uploaded SVGs with occurrence frequency.
    """
    try:
        conn = get_assets_connection()
        db_tags = get_screentone_tag_cloud(conn)
        conn.close()

        # Built-in manga taxonomy seeds
        built_in_seeds = {
            "halftone": 6,
            "kakeami": 5,
            "shonen": 8,
            "action": 7,
            "lightning": 2,
            "shatter": 2,
            "smoke": 2,
            "starburst": 2,
            "speedline": 4,
            "aura": 2,
            "horror": 2,
            "organic": 5,
            "background": 10,
            "shadow": 6,
            "hatch": 4
        }
        tag_dict = {t["tag"]: t["count"] for t in db_tags}
        for k, v in built_in_seeds.items():
            tag_dict[k] = tag_dict.get(k, 0) + v

        merged = [
            {"tag": k, "count": v}
            for k, v in sorted(tag_dict.items(), key=lambda x: (-x[1], x[0]))
        ]
        return {"status": "success", "total_tags": len(merged), "tags": merged}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search")
async def universal_screentone_search(
    q: Optional[str] = Query(None),
    tag: Optional[str] = Query(None),
    source: Optional[str] = Query("all"),   # 'all', 'python', 'custom_svg', 'backgrounds'
    category: Optional[str] = Query(None)
):
    """
    Universal search engine querying across built-in Python catalog,
    user-saved presets, user-uploaded SVG codes, and manga backgrounds.
    """
    try:
        conn = get_assets_connection()
        query_str = (q or "").strip().lower()
        tag_str = (tag or "").strip().lower()
        results = []

        # 1. Built-in Python Archetypes
        if source in ("all", "python"):
            for pid, pat in SCREENTONE_CATALOG.items():
                fam = pat.get("family", "")
                if category and category != "all" and fam != category:
                    continue

                # Built-in derived tags
                pat_tags = ["python", fam.lower().replace(" ", "-")]
                if "dot" in pid or "screen" in pid:
                    pat_tags.extend(["halftone", "basic-tone"])
                if "line" in pid or "hatch" in pid or "kakeami" in pid:
                    pat_tags.extend(["hatch", "kakeami", "shadow"])
                if "fx" in pid or "burst" in pid or "flash" in pid or "speed" in pid:
                    pat_tags.extend(["action", "sfx", "shonen"])
                if "lightning" in pid:
                    pat_tags.append("lightning")
                if "voronoi" in pid:
                    pat_tags.append("shatter")
                if "starburst" in pid:
                    pat_tags.append("starburst")
                if "smoke" in pid:
                    pat_tags.append("smoke")
                if "aura" in pid:
                    pat_tags.append("aura")
                if "scales" in pid or "cells" in pid or "sand" in pid:
                    pat_tags.append("organic")

                # Filter checks
                match_tag = not tag_str or any(tag_str in t for t in pat_tags)
                text_to_search = f"{pat['name']} {pat.get('japanese_name', '')} {pat.get('description', '')} {' '.join(pat_tags)}".lower()
                match_query = not query_str or query_str in text_to_search

                if match_tag and match_query:
                    results.append({
                        "id": pat["id"],
                        "title": pat["name"],
                        "japanese_name": pat.get("japanese_name", ""),
                        "type": "builtin_python",
                        "source": "Python Core",
                        "family": fam,
                        "category": "Basic Tone" if fam in ("Halftone Dots", "Lines & Hatches", "Crosshatching") else "Manga SFX",
                        "description": pat.get("description", ""),
                        "preview_url": f"/static/assets/screentones/screentone_{pat['id']}_transparent.png?v=20261105b",
                        "download_url_2300": f"/api/creative-assets/screentones/download/{pat['id']}?size=2300",
                        "download_url_tile": f"/api/creative-assets/screentones/download/{pat['id']}?size=512",
                        "download_url_svg": f"/api/creative-assets/screentones/download-svg/{pat['id']}",
                        "tags": pat_tags
                    })

            # 2. User-Saved Python Presets
            custom_presets = get_screentone_presets(conn)
            for cp in custom_presets:
                if category and category != "all" and cp["category"] != category:
                    continue
                cp_tags = cp.get("tag_list", []) + ["custom-preset", "python"]
                match_tag = not tag_str or any(tag_str in t for t in cp_tags)
                text_to_search = f"{cp['name']} {cp.get('notes', '')} {' '.join(cp_tags)}".lower()
                match_query = not query_str or query_str in text_to_search

                if match_tag and match_query:
                    results.append({
                        "id": cp["id"],
                        "title": cp["name"],
                        "japanese_name": "",
                        "type": "custom_python",
                        "source": "User Python Preset",
                        "family": "Custom Presets",
                        "category": "Basic Tone" if cp["category"] == "basic_tone" else "Manga SFX",
                        "description": cp.get("notes", "User-customized screentone preset."),
                        "preview_url": cp.get("preview_data_uri") or "/static/assets/screentones/screentone_dot_screen_45_transparent.png",
                        "download_url_2300": f"/api/creative-assets/screentones/download/{cp['pattern_id']}?density={cp['density']}&frequency={cp['frequency']}&size=2300",
                        "download_url_tile": f"/api/creative-assets/screentones/download/{cp['pattern_id']}?density={cp['density']}&frequency={cp['frequency']}&size=512",
                        "download_url_svg": f"/api/creative-assets/screentones/download-svg/{cp['pattern_id']}?density={cp['density']}&frequency={cp['frequency']}",
                        "tags": cp_tags,
                        "preset_data": cp
                    })

        # 3. User Uploaded SVGs
        if source in ("all", "custom_svg"):
            uploaded_svgs = get_uploaded_svgs(conn)
            for us in uploaded_svgs:
                us_tags = us.get("tag_list", []) + ["uploaded-svg", "vector"]
                match_tag = not tag_str or any(tag_str in t for t in us_tags)
                text_to_search = f"{us['title']} {us.get('author', '')} {us.get('notes', '')} {' '.join(us_tags)}".lower()
                match_query = not query_str or query_str in text_to_search

                if match_tag and match_query:
                    results.append({
                        "id": us["id"],
                        "title": us["title"],
                        "japanese_name": "",
                        "type": "custom_svg",
                        "source": "Uploaded SVG",
                        "family": us.get("category", "Custom SVG"),
                        "category": "Custom SVG",
                        "description": us.get("notes") or f"Custom vector uploaded by {us.get('author', 'User')}",
                        "preview_url": us.get("preview_data_uri"),
                        "svg_content": us.get("svg_content"),
                        "tags": us_tags
                    })

        # 4. Manga Backgrounds
        if source in ("all", "backgrounds"):
            uploaded_bgs = get_uploaded_backgrounds(conn)
            for bg in uploaded_bgs:
                bg_tags = bg.get("tag_list", []) + ["background", "manga-scene", "vector"]
                match_tag = not tag_str or any(tag_str in t for t in bg_tags)
                text_to_search = f"{bg['title']} {bg.get('author', '')} {bg.get('notes', '')} {' '.join(bg_tags)}".lower()
                match_query = not query_str or query_str in text_to_search

                if match_tag and match_query:
                    results.append({
                        "id": bg["id"],
                        "title": bg["title"],
                        "japanese_name": "",
                        "type": "background_svg",
                        "source": "Manga Background",
                        "family": bg.get("category", "Urban"),
                        "category": "Background",
                        "description": bg.get("notes") or f"Manga background by {bg.get('author', 'Studio')}",
                        "preview_url": bg.get("preview_data_uri"),
                        "svg_content": bg.get("svg_content"),
                        "tags": bg_tags
                    })

        conn.close()
        return {"status": "success", "total_results": len(results), "results": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
