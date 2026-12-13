"""Seed sample upcoming events and a demo admin user into tickets.db."""
import os
from datetime import datetime, timedelta, timezone
from .auth import _hash
from .db import SCHEMA, connect, ensure_migrations
from .main import DB_PATH

SAMPLE_EVENTS = [
    {
        "code": "JAZZ-2026",
        "name": "Midnight Jazz Quartet Live",
        "venue": "Blue Note Lounge, Bengaluru",
        "category": "Concert",
        "days_ahead": 7,
        "price": 1299,
        "seats": 85,
        "featured": 1,
        "image_url": "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&w=1200&q=80",
        "description": "An intimate evening of classic and contemporary jazz performed by an acclaimed four-piece ensemble. Doors open 45 minutes prior with curated acoustic warmups.",
    },
    {
        "code": "COMEDY-BLR",
        "name": "Stand-Up Special: Late Night Laughs",
        "venue": "The Comedy Theatre, Indiranagar",
        "category": "Comedy",
        "days_ahead": 4,
        "price": 699,
        "seats": 42,
        "featured": 1,
        "image_url": "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?auto=format&fit=crop&w=1200&q=80",
        "description": "Five of India's sharpest stand-up comedians bring brand-new material to the stage for an unscripted night of crowd work and storytelling.",
    },
    {
        "code": "DEVCONF-26",
        "name": "AI & Full-Stack Summit 2026",
        "venue": "KTPO Convention Center, Whitefield",
        "category": "Tech",
        "days_ahead": 14,
        "price": 2499,
        "seats": 210,
        "featured": 1,
        "image_url": "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80",
        "description": "Full-day conference featuring live architecture deep-dives, hands-on AI engineering workshops, and networking with 500+ builders.",
    },
    {
        "code": "INDIE-FEST",
        "name": "Sunset Indie Music Festival",
        "venue": "Jayamahal Palace Grounds, Bengaluru",
        "category": "Concert",
        "days_ahead": 21,
        "price": 1799,
        "seats": 320,
        "featured": 0,
        "image_url": "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=1200&q=80",
        "description": "Three outdoor stages, twelve indie bands, artisan food stalls, and golden-hour sets under the open sky.",
    },
    {
        "code": "THEATRE-09",
        "name": "The Glass Menagerie — Stage Revival",
        "venue": "Ranga Shankara, JP Nagar",
        "category": "Theatre",
        "days_ahead": 10,
        "price": 550,
        "seats": 64,
        "featured": 0,
        "image_url": "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?auto=format&fit=crop&w=1200&q=80",
        "description": "A critically acclaimed theatrical production exploring memory, ambition, and family bonds with minimal staging and live cello.",
    },
    {
        "code": "MARATHON-10K",
        "name": "Cubbon Park Sunrise 10K Run",
        "venue": "Cubbon Park Main Gate, Bengaluru",
        "category": "Sports",
        "days_ahead": 18,
        "price": 850,
        "seats": 150,
        "featured": 0,
        "image_url": "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&w=1200&q=80",
        "description": "Timed 10K and 5K community run through tree-lined avenues. Includes race bib, hydration stations, and finisher medal.",
    },
    {
        "code": "CERAMIC-WK",
        "name": "Wheel-Throwing Pottery Workshop",
        "venue": "Clay & Kiln Studio, Koramangala",
        "category": "Workshop",
        "days_ahead": 5,
        "price": 1450,
        "seats": 12,
        "featured": 0,
        "image_url": "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80",
        "description": "Beginner-friendly 3-hour guided pottery session. All clay, tools, glazing, and kiln firing included — take home two pieces.",
    },
    {
        "code": "SYMPHONY-26",
        "name": "Candlelight Film Scores Orchestra",
        "venue": "Chowdiah Memorial Hall, Malleswaram",
        "category": "Concert",
        "days_ahead": 28,
        "price": 1999,
        "seats": 95,
        "featured": 1,
        "image_url": "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?auto=format&fit=crop&w=1200&q=80",
        "description": "A 24-piece chamber orchestra performs iconic cinema soundtracks illuminated by over 1,000 flameless candles.",
    },
]


def seed(db_path: str = DB_PATH) -> None:
    now = datetime.now(timezone.utc)
    with connect(db_path) as conn:
        conn.executescript(SCHEMA)
        ensure_migrations(conn)
        # Ensure a demo admin exists
        admin_email = "admin@stubs.in"
        if not conn.execute("SELECT 1 FROM users WHERE email=?", (admin_email,)).fetchone():
            conn.execute(
                "INSERT INTO users(email, password, is_admin, name, created_at) VALUES(?, ?, 1, ?, ?)",
                (admin_email, _hash("admin12345", os.urandom(16)), "Admin", now.isoformat(timespec="seconds")),
            )
        for item in SAMPLE_EVENTS:
            if conn.execute("SELECT 1 FROM events WHERE code=?", (item["code"],)).fetchone():
                continue
            starts_at = (now + timedelta(days=item["days_ahead"])).replace(hour=13, minute=30, second=0, microsecond=0).isoformat(timespec="seconds")
            conn.execute(
                """
                INSERT INTO events(code, name, venue, category, starts_at, price, seats, description, image_url, featured)
                VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    item["code"],
                    item["name"],
                    item["venue"],
                    item["category"],
                    starts_at,
                    item["price"],
                    item["seats"],
                    item["description"],
                    item["image_url"],
                    item["featured"],
                ),
            )
    print("Seeded sample events and admin account (admin@stubs.in / admin12345).")


if __name__ == "__main__":
    seed()
