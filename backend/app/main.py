"""Application factory and admin CLI: python -m app.main <email>"""
import os, sys
from fastapi import FastAPI
from . import auth, bookings, events
from .db import SCHEMA, connect, ensure_migrations

DB_PATH = os.getenv("DB_PATH", "tickets.db")


def create_app(db_path: str = DB_PATH) -> FastAPI:
    with connect(db_path) as conn:
        conn.executescript(SCHEMA)
        ensure_migrations(conn)
    app = FastAPI(title="Stubs — Event Ticket Booking")
    app.state.db = db_path
    app.include_router(auth.router)
    app.include_router(events.public_router)
    app.include_router(events.router)
    app.include_router(events.admin_router)
    app.include_router(bookings.router)
    return app


def make_admin(db_path: str, email: str) -> int:
    with connect(db_path) as conn:
        return conn.execute("UPDATE users SET is_admin=1 WHERE email=?", (email.lower(),)).rowcount


if __name__ == "__main__":
    print("Done" if make_admin(DB_PATH, sys.argv[1]) else "No such user; register first")
