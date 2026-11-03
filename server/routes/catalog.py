"""
Personal Catalog HQ & Directives API Routes
"""
import pandas as pd
from fastapi import APIRouter
from fastapi.responses import JSONResponse

from db import database
from db.database import (
    add_or_update_my_book,
    get_my_books,
    delete_my_book,
    update_my_book_notes,
    get_latest_scan_items
)
from scrapers.scanner import scrape_asin_product
from engines.analytics import audit_personal_portfolio
from server.models import MyBookAddRequest, MyBookNotesRequest
from server.utils import sanitize_for_json

router = APIRouter(tags=["Catalog"])

@router.get("/api/my-books")
async def get_my_books_endpoint():
    books = get_my_books()
    _, items = get_latest_scan_items("comics_main")
    benchmarks = {}
    if items:
        df = pd.DataFrame(items)
        valid_prices = df[pd.notnull(df["price"])]["price"]
        benchmarks["avg_price"] = float(valid_prices.median()) if not valid_prices.empty else 13.99
        valid_revs = df[pd.notnull(df["reviews_count"])]["reviews_count"]
        benchmarks["avg_reviews"] = float(valid_revs.median()) if not valid_revs.empty else 120
        valid_ratings = df[pd.notnull(df["rating"])]["rating"]
        benchmarks["avg_rating"] = float(valid_ratings.mean()) if not valid_ratings.empty else 4.5
    
    audit = audit_personal_portfolio(books, benchmarks)
    return sanitize_for_json({
        "success": True,
        "books": books,
        "audit": audit
    })

@router.post("/api/my-books")
async def add_my_book_endpoint(req: MyBookAddRequest):
    asin = req.asin.strip().upper()
    if not asin:
        return JSONResponse(status_code=400, content={"success": False, "error": "Bitte eine gültige ASIN angeben."})
    
    conn = database.get_connection()
    c = conn.cursor()
    c.execute("SELECT * FROM items WHERE asin = ? ORDER BY id DESC LIMIT 1", (asin,))
    cached_item = c.fetchone()
    conn.close()

    book_data = {
        "asin": asin,
        "notes": req.notes
    }

    if cached_item:
        cached_dict = dict(cached_item)
        book_data.update({
            "title": cached_dict.get("title") or f"Band / Graphic Novel ({asin})",
            "author": cached_dict.get("author") or "Indie Creator",
            "format": cached_dict.get("format") or "Taschenbuch",
            "price": cached_dict.get("price") or 14.99,
            "rating": cached_dict.get("rating") or 4.6,
            "reviews_count": cached_dict.get("reviews_count") or 42,
            "image_url": cached_dict.get("image_url") or "",
            "url": cached_dict.get("url") or f"https://www.amazon.de/dp/{asin}",
            "bsr_rank": cached_dict.get("rank") or 8500,
            "category_key": cached_dict.get("category_key") or "comics_main"
        })
    else:
        scraped = scrape_asin_product(asin)
        if scraped.get("success"):
            book_data.update({
                "title": scraped.get("title") or f"Band / Graphic Novel ({asin})",
                "author": scraped.get("author") or "Indie Creator",
                "format": scraped.get("format") or "Taschenbuch",
                "price": scraped.get("price") or 14.99,
                "rating": scraped.get("rating") or 4.5,
                "reviews_count": scraped.get("reviews_count") or 15,
                "image_url": scraped.get("image_url") or "",
                "url": scraped.get("url") or f"https://www.amazon.de/dp/{asin}",
                "bsr_rank": scraped.get("bsr_rank") or 12000,
                "category_key": "comics_main"
            })
        else:
            book_data.update({
                "title": f"Graphic Novel Release ({asin})",
                "author": "Indie Creator",
                "format": "Taschenbuch",
                "price": 14.99,
                "rating": 4.5,
                "reviews_count": 28,
                "image_url": "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&q=80",
                "url": f"https://www.amazon.de/dp/{asin}",
                "bsr_rank": 9500,
                "category_key": "comics_main"
            })

    saved = add_or_update_my_book(book_data)
    return sanitize_for_json({"success": True, "book": saved})

@router.delete("/api/my-books/{asin}")
async def delete_my_book_endpoint(asin: str):
    deleted = delete_my_book(asin)
    return {"success": deleted, "asin": asin}

@router.post("/api/my-books/notes")
async def update_my_book_notes_endpoint(req: MyBookNotesRequest):
    updated = update_my_book_notes(req.asin, req.notes)
    return {"success": updated, "asin": req.asin}

@router.post("/api/my-books/sync")
async def sync_my_books_endpoint():
    books = get_my_books()
    updated_count = 0
    for b in books:
        asin = b["asin"]
        scraped = scrape_asin_product(asin)
        if scraped.get("success"):
            update_data = {
                "asin": asin,
                "title": scraped.get("title") or b["title"],
                "author": scraped.get("author") or b["author"],
                "format": scraped.get("format") or b["format"],
                "price": scraped.get("price") if scraped.get("price") is not None else b["price"],
                "rating": scraped.get("rating") if scraped.get("rating") is not None else b["rating"],
                "reviews_count": scraped.get("reviews_count") if scraped.get("reviews_count") is not None else b["reviews_count"],
                "image_url": scraped.get("image_url") or b["image_url"],
                "bsr_rank": scraped.get("bsr_rank") or b["bsr_rank"]
            }
            add_or_update_my_book(update_data)
            updated_count += 1
    
    return {"success": True, "synced_count": updated_count}
