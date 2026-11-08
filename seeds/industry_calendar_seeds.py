"""
Comic Radar OS - Industry Competitor Release Solicitations Seed
seeds/industry_calendar_seeds.py

Comprehensive 90-day to 120-day forward publishing schedule baseline
across all major comic, manga, graphic novel, and literary imprints:
- Manga Giants: VIZ Media, Kodansha USA, Yen Press, Seven Seas
- Superhero Big 2: Marvel Comics, DC Comics
- Premier Indie & Creator-Owned: Image Comics, Dark Horse Comics, BOOM! Studios
- Literary, Archival & Indie: Fantagraphics Books, Drawn & Quarterly, First Second
- Young Adult & Middle Grade: Scholastic / Graphix, Random House Graphic
"""

from typing import Any, Dict, List

INDUSTRY_SOLICITATIONS_BASELINE: List[Dict[str, Any]] = [
    # ==========================================
    # NOVEMBER 2026
    # ==========================================
    # Fantagraphics Books
    {
        "asin": "1683969103",
        "title": "Love and Rockets: The First Fifty Vol. 1 (40th Anniversary)",
        "series_title": "Love and Rockets",
        "series_slug": "love-and-rockets",
        "volume_number": 1.0,
        "author": "Gilbert Hernandez, Jaime Hernandez",
        "publisher": "Fantagraphics Books",
        "format": "Deluxe Hardcover",
        "price": 39.99,
        "rating": 4.9,
        "reviews_count": 340,
        "bsr_rank": 820,
        "publication_date": "2026-11-10",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81xUePj7pSL._AC_UY218_.jpg"
    },
    {
        "asin": "1683969111",
        "title": "Now: The New Comics Anthology #14",
        "series_title": "Now: The New Comics Anthology",
        "series_slug": "now-comics-anthology",
        "volume_number": 14.0,
        "author": "Eric Reynolds (Ed.)",
        "publisher": "Fantagraphics Books",
        "format": "Paperback",
        "price": 14.99,
        "rating": 4.8,
        "reviews_count": 120,
        "bsr_rank": 2450,
        "publication_date": "2026-11-24",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/71R2cPQX35L._AC_UY218_.jpg"
    },
    # Dark Horse Comics
    {
        "asin": "1506742017",
        "title": "Berserk Deluxe Edition, Vol. 15",
        "series_title": "Berserk Deluxe Edition",
        "series_slug": "berserk-deluxe-edition",
        "volume_number": 15.0,
        "author": "Kentaro Miura, Studio Gaga",
        "publisher": "Dark Horse Comics",
        "format": "Deluxe Hardcover",
        "price": 49.99,
        "rating": 5.0,
        "reviews_count": 8900,
        "bsr_rank": 14,
        "publication_date": "2026-11-17",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/91tS2hY+i5L._AC_UY218_.jpg"
    },
    {
        "asin": "1506742025",
        "title": "The Witcher: Corvo Bianco Graphic Novel",
        "series_title": "The Witcher Graphic Novels",
        "series_slug": "the-witcher-graphic-novels",
        "volume_number": 6.0,
        "author": "Bartosz Sztybor, Corrado Mastantuono",
        "publisher": "Dark Horse Comics",
        "format": "Paperback",
        "price": 19.99,
        "rating": 4.7,
        "reviews_count": 520,
        "bsr_rank": 430,
        "publication_date": "2026-11-24",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81A+sWfX8wL._AC_UY218_.jpg"
    },
    # VIZ Media
    {
        "asin": "1974751015",
        "title": "Chainsaw Man, Vol. 18",
        "series_title": "Chainsaw Man",
        "series_slug": "chainsaw-man",
        "volume_number": 18.0,
        "author": "Tatsuki Fujimoto",
        "publisher": "VIZ Media",
        "format": "Paperback",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 6800,
        "bsr_rank": 8,
        "publication_date": "2026-11-03",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81k3fG2q1GL._AC_UY218_.jpg"
    },
    {
        "asin": "1974751023",
        "title": "Jujutsu Kaisen, Vol. 25",
        "series_title": "Jujutsu Kaisen",
        "series_slug": "jujutsu-kaisen",
        "volume_number": 25.0,
        "author": "Gege Akutami",
        "publisher": "VIZ Media",
        "format": "Paperback",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 9200,
        "bsr_rank": 5,
        "publication_date": "2026-11-17",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81+Xp6xQ2vL._AC_UY218_.jpg"
    },
    {
        "asin": "1974751031",
        "title": "Dandadan, Vol. 10",
        "series_title": "Dandadan",
        "series_slug": "dandadan",
        "volume_number": 10.0,
        "author": "Yukinobu Tatsu",
        "publisher": "VIZ Media",
        "format": "Paperback",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 3100,
        "bsr_rank": 22,
        "publication_date": "2026-11-10",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/71R2cPQX35L._AC_UY218_.jpg"
    },
    # DC Comics
    {
        "asin": "177953101X",
        "title": "Absolute Batman, Vol. 1: Dark Ground",
        "series_title": "Absolute Batman",
        "series_slug": "absolute-batman",
        "volume_number": 1.0,
        "author": "Scott Snyder, Nick Dragotta",
        "publisher": "DC Comics",
        "format": "Deluxe Hardcover",
        "price": 29.99,
        "rating": 4.9,
        "reviews_count": 2900,
        "bsr_rank": 12,
        "publication_date": "2026-11-24",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81q2X9pZ6WL._AC_UY218_.jpg"
    },
    # Marvel Comics
    {
        "asin": "1302961012",
        "title": "Ultimate Spider-Man by Jonathan Hickman, Vol. 2",
        "series_title": "Ultimate Spider-Man",
        "series_slug": "ultimate-spider-man-hickman",
        "volume_number": 2.0,
        "author": "Jonathan Hickman, Marco Checchetto",
        "publisher": "Marvel Comics",
        "format": "Paperback",
        "price": 19.99,
        "rating": 4.9,
        "reviews_count": 4200,
        "bsr_rank": 16,
        "publication_date": "2026-11-17",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81xUePj7pSL._AC_UY218_.jpg"
    },
    # Image Comics
    {
        "asin": "1534331018",
        "title": "Saga, Vol. 12",
        "series_title": "Saga",
        "series_slug": "saga",
        "volume_number": 12.0,
        "author": "Brian K. Vaughan, Fiona Staples",
        "publisher": "Image Comics",
        "format": "Paperback",
        "price": 16.99,
        "rating": 4.9,
        "reviews_count": 5600,
        "bsr_rank": 19,
        "publication_date": "2026-11-10",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/91tS2hY+i5L._AC_UY218_.jpg"
    },
    # Scholastic / Graphix
    {
        "asin": "1338891014",
        "title": "Dog Man: The Scarlet Shedder (Graphic Novel)",
        "series_title": "Dog Man",
        "series_slug": "dog-man",
        "volume_number": 12.0,
        "author": "Dav Pilkey",
        "publisher": "Scholastic / Graphix",
        "format": "Hardcover",
        "price": 14.99,
        "rating": 4.9,
        "reviews_count": 18400,
        "bsr_rank": 2,
        "publication_date": "2026-11-03",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81A+sWfX8wL._AC_UY218_.jpg"
    },

    # ==========================================
    # DECEMBER 2026
    # ==========================================
    # Fantagraphics Books
    {
        "asin": "1683969200",
        "title": "The Complete Peanuts: 1999 to 2000 & Sunday Pages Vol. 25",
        "series_title": "The Complete Peanuts",
        "series_slug": "the-complete-peanuts",
        "volume_number": 25.0,
        "author": "Charles M. Schulz",
        "publisher": "Fantagraphics Books",
        "format": "Hardcover",
        "price": 34.99,
        "rating": 4.9,
        "reviews_count": 680,
        "bsr_rank": 950,
        "publication_date": "2026-12-08",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81xUePj7pSL._AC_UY218_.jpg"
    },
    # Dark Horse Comics
    {
        "asin": "1506742106",
        "title": "Hellboy and the B.P.R.D.: The Secret of Chesbro & Others Omnibus",
        "series_title": "Hellboy Omnibus",
        "series_slug": "hellboy-omnibus",
        "volume_number": 7.0,
        "author": "Mike Mignola, Christopher Golden",
        "publisher": "Dark Horse Comics",
        "format": "Paperback",
        "price": 24.99,
        "rating": 4.8,
        "reviews_count": 410,
        "bsr_rank": 1100,
        "publication_date": "2026-12-15",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/71R2cPQX35L._AC_UY218_.jpg"
    },
    # VIZ Media
    {
        "asin": "1974751104",
        "title": "Spy x Family, Vol. 13",
        "series_title": "Spy x Family",
        "series_slug": "spy-x-family",
        "volume_number": 13.0,
        "author": "Tatsuya Endo",
        "publisher": "VIZ Media",
        "format": "Paperback",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 7800,
        "bsr_rank": 6,
        "publication_date": "2026-12-01",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81k3fG2q1GL._AC_UY218_.jpg"
    },
    {
        "asin": "1974751112",
        "title": "Frieren: Beyond Journey's End, Vol. 12",
        "series_title": "Frieren: Beyond Journey's End",
        "series_slug": "frieren-beyond-journeys-end",
        "volume_number": 12.0,
        "author": "Kanehito Yamada, Tsukasa Abe",
        "publisher": "VIZ Media",
        "format": "Paperback",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 4500,
        "bsr_rank": 11,
        "publication_date": "2026-12-15",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81+Xp6xQ2vL._AC_UY218_.jpg"
    },
    # Kodansha USA
    {
        "asin": "1646519108",
        "title": "Vinland Saga Deluxe Edition, Vol. 5",
        "series_title": "Vinland Saga Deluxe Edition",
        "series_slug": "vinland-saga-deluxe",
        "volume_number": 5.0,
        "author": "Makoto Yukimura",
        "publisher": "Kodansha USA",
        "format": "Deluxe Hardcover",
        "price": 54.99,
        "rating": 5.0,
        "reviews_count": 3100,
        "bsr_rank": 28,
        "publication_date": "2026-12-08",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/91tS2hY+i5L._AC_UY218_.jpg"
    },
    # Yen Press
    {
        "asin": "1975391012",
        "title": "Solo Leveling, Vol. 9 (Comic)",
        "series_title": "Solo Leveling (Comic)",
        "series_slug": "solo-leveling-comic",
        "volume_number": 9.0,
        "author": "Chugong, DUBU (REDICE Studio)",
        "publisher": "Yen Press",
        "format": "Trade Paperback",
        "price": 20.00,
        "rating": 4.9,
        "reviews_count": 6400,
        "bsr_rank": 15,
        "publication_date": "2026-12-15",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81A+sWfX8wL._AC_UY218_.jpg"
    },
    # Marvel Comics
    {
        "asin": "1302961101",
        "title": "Immortal Thor by Al Ewing, Vol. 3",
        "series_title": "Immortal Thor",
        "series_slug": "immortal-thor",
        "volume_number": 3.0,
        "author": "Al Ewing, Martin Coccolo",
        "publisher": "Marvel Comics",
        "format": "Paperback",
        "price": 19.99,
        "rating": 4.8,
        "reviews_count": 1800,
        "bsr_rank": 88,
        "publication_date": "2026-12-08",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81q2X9pZ6WL._AC_UY218_.jpg"
    },

    # ==========================================
    # JANUARY 2027
    # ==========================================
    # Dark Horse Comics
    {
        "asin": "1506742203",
        "title": "Usagi Yojimbo Saga: Volume 10 (Second Edition)",
        "series_title": "Usagi Yojimbo Saga",
        "series_slug": "usagi-yojimbo-saga",
        "volume_number": 10.0,
        "author": "Stan Sakai",
        "publisher": "Dark Horse Comics",
        "format": "Paperback",
        "price": 29.99,
        "rating": 4.9,
        "reviews_count": 920,
        "bsr_rank": 640,
        "publication_date": "2027-01-19",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81xUePj7pSL._AC_UY218_.jpg"
    },
    # Fantagraphics Books
    {
        "asin": "1683969308",
        "title": "Kramer's Ergot 11: Expanded Archival Edition",
        "series_title": "Kramers Ergot",
        "series_slug": "kramers-ergot",
        "volume_number": 11.0,
        "author": "Sammy Harkham (Ed.)",
        "publisher": "Fantagraphics Books",
        "format": "Oversized Hardcover",
        "price": 45.00,
        "rating": 4.8,
        "reviews_count": 190,
        "bsr_rank": 1800,
        "publication_date": "2027-01-26",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/71R2cPQX35L._AC_UY218_.jpg"
    },
    # Seven Seas Entertainment
    {
        "asin": "1638589100",
        "title": "The Apothecary Diaries (Manga), Vol. 13",
        "series_title": "The Apothecary Diaries (Manga)",
        "series_slug": "the-apothecary-diaries-manga",
        "volume_number": 13.0,
        "author": "Natsu Hyuuga, Nekokurage",
        "publisher": "Seven Seas Entertainment",
        "format": "Paperback",
        "price": 12.99,
        "rating": 4.9,
        "reviews_count": 3400,
        "bsr_rank": 35,
        "publication_date": "2027-01-12",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81k3fG2q1GL._AC_UY218_.jpg"
    },
    # DC Comics
    {
        "asin": "1779531206",
        "title": "Nightwing by Tom Taylor: Complete Omnibus Vol. 1",
        "series_title": "Nightwing Omnibus",
        "series_slug": "nightwing-omnibus",
        "volume_number": 1.0,
        "author": "Tom Taylor, Bruno Redondo",
        "publisher": "DC Comics",
        "format": "Hardcover Omnibus",
        "price": 99.99,
        "rating": 4.9,
        "reviews_count": 1400,
        "bsr_rank": 75,
        "publication_date": "2027-01-19",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81+Xp6xQ2vL._AC_UY218_.jpg"
    },
    # BOOM! Studios
    {
        "asin": "1684159105",
        "title": "Something Is Killing the Children, Vol. 8",
        "series_title": "Something Is Killing the Children",
        "series_slug": "something-is-killing-the-children",
        "volume_number": 8.0,
        "author": "James Tynion IV, Werther Dell'Edera",
        "publisher": "BOOM! Studios",
        "format": "Paperback",
        "price": 14.99,
        "rating": 4.9,
        "reviews_count": 4800,
        "bsr_rank": 42,
        "publication_date": "2027-01-26",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/91tS2hY+i5L._AC_UY218_.jpg"
    },

    # ==========================================
    # FEBRUARY 2027
    # ==========================================
    # Kodansha USA
    {
        "asin": "1646519205",
        "title": "Witch Hat Atelier, Vol. 14",
        "series_title": "Witch Hat Atelier",
        "series_slug": "witch-hat-atelier",
        "volume_number": 14.0,
        "author": "Kamome Shirahama",
        "publisher": "Kodansha USA",
        "format": "Paperback",
        "price": 12.99,
        "rating": 4.9,
        "reviews_count": 2800,
        "bsr_rank": 52,
        "publication_date": "2027-02-09",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81A+sWfX8wL._AC_UY218_.jpg"
    },
    # Image Comics
    {
        "asin": "1534331204",
        "title": "The Department of Truth, Vol. 5",
        "series_title": "The Department of Truth",
        "series_slug": "the-department-of-truth",
        "volume_number": 5.0,
        "author": "James Tynion IV, Martin Simmonds",
        "publisher": "Image Comics",
        "format": "Paperback",
        "price": 16.99,
        "rating": 4.8,
        "reviews_count": 2100,
        "bsr_rank": 95,
        "publication_date": "2027-02-16",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81q2X9pZ6WL._AC_UY218_.jpg"
    },
    # First Second
    {
        "asin": "1250891019",
        "title": "InvestiGators: Agents of S.U.I.T. Vol. 4",
        "series_title": "InvestiGators",
        "series_slug": "investigators",
        "volume_number": 4.0,
        "author": "John Patrick Green",
        "publisher": "First Second (Macmillan)",
        "format": "Hardcover",
        "price": 11.99,
        "rating": 4.9,
        "reviews_count": 3100,
        "bsr_rank": 68,
        "publication_date": "2027-02-23",
        "is_preorder": 1,
        "cover_url": "https://m.media-amazon.com/images/I/81xUePj7pSL._AC_UY218_.jpg"
    }
]
