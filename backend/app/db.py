"""SQLite persistence. One connection per request; `with conn` makes a transaction."""
import sqlite3

SCHEMA = """
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  is_admin INTEGER NOT NULL DEFAULT 0,
  name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT ''
);
CREATE TABLE IF NOT EXISTS events(
  id INTEGER PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  venue TEXT NOT NULL,
  category TEXT NOT NULL,
  starts_at TEXT NOT NULL,
  price REAL NOT NULL,
  seats INTEGER NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL DEFAULT '',
  featured INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS bookings(
  id INTEGER PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  event_id INTEGER NOT NULL REFERENCES events(id),
  tickets INTEGER NOT NULL,
  total_price REAL NOT NULL,
  booked_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed',
  reference TEXT NOT NULL DEFAULT '',
  unit_price REAL NOT NULL DEFAULT 0
);
"""

MIGRATIONS = [
    ("users", "name", "TEXT NOT NULL DEFAULT ''"),
    ("users", "created_at", "TEXT NOT NULL DEFAULT ''"),
    ("events", "description", "TEXT NOT NULL DEFAULT ''"),
    ("events", "image_url", "TEXT NOT NULL DEFAULT ''"),
    ("events", "featured", "INTEGER NOT NULL DEFAULT 0"),
    ("bookings", "reference", "TEXT NOT NULL DEFAULT ''"),
    ("bookings", "unit_price", "REAL NOT NULL DEFAULT 0"),
]


def ensure_migrations(conn: sqlite3.Connection) -> None:
    """Add any new columns to an existing SQLite database without losing data."""
    for table, col, definition in MIGRATIONS:
        cols = {r["name"] for r in conn.execute(f"PRAGMA table_info({table})")}
        if col not in cols:
            conn.execute(f"ALTER TABLE {table} ADD COLUMN {col} {definition}")


def connect(path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn
