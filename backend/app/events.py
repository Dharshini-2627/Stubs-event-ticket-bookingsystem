"""Event listing, search and admin management."""
import sqlite3
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictInt
from .auth import admin_user, current_user, get_db

router = APIRouter(prefix="/api/events", dependencies=[Depends(current_user)])
public_router = APIRouter(prefix="/api/public")
admin_router = APIRouter(prefix="/api/admin", dependencies=[Depends(admin_user)])

SORT_CLAUSES = {
    "date_asc": "starts_at ASC",
    "date_desc": "starts_at DESC",
    "price_asc": "price ASC, starts_at ASC",
    "price_desc": "price DESC, starts_at ASC",
}


class EventIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    code: str = Field(min_length=1)
    name: str = Field(min_length=1)
    venue: str = Field(min_length=1)
    category: str = Field(min_length=1)
    starts_at: AwareDatetime
    price: float = Field(ge=0, allow_inf_nan=False)
    seats: StrictInt = Field(ge=0)
    description: str = Field(default="")
    image_url: str = Field(default="")
    featured: bool = Field(default=False)


class Seats(BaseModel):
    seats: StrictInt = Field(ge=1)


def utc(value: datetime) -> str:
    """Fixed-width UTC text, so string comparison matches time order."""
    return value.astimezone(timezone.utc).isoformat(timespec="seconds")


def now() -> str:
    return utc(datetime.now(timezone.utc))


def _row_to_event(row) -> dict:
    d = dict(row)
    d["featured"] = bool(d.get("featured", 0))
    return d


def find(db, event_id: int) -> dict:
    row = db.execute("SELECT * FROM events WHERE id=?", (event_id,)).fetchone()
    if not row:
        raise HTTPException(404, "Event not found")
    return _row_to_event(row)


def save(db, body: EventIn, event_id: int | None = None) -> dict:
    values = body.model_dump() | {"starts_at": utc(body.starts_at), "featured": int(body.featured)}
    cols = ", ".join(values)
    marks = ", ".join("?" * len(values))
    sql = (
        f"INSERT INTO events({cols}) VALUES({marks})"
        if event_id is None
        else f"UPDATE events SET ({cols}) = ({marks}) WHERE id={int(event_id)}"
    )
    try:
        with db:
            cur = db.execute(sql, list(values.values()))
    except sqlite3.IntegrityError:
        raise HTTPException(409, f"Event code '{body.code}' already exists")
    return find(db, event_id or cur.lastrowid)


def _query_events(
    db,
    name: str = "",
    venue: str = "",
    category: str = "",
    date_from: str = "",
    date_to: str = "",
    min_price: float | None = None,
    max_price: float | None = None,
    sort_by: str = "date_asc",
    include_past: bool = False,
):
    where, args = ([] if include_past else ["starts_at > ?"]), ([] if include_past else [now()])
    for clause, value in [
        ("instr(lower(name), lower(?))", name),
        ("instr(lower(venue), lower(?))", venue),
        ("lower(category) = lower(?)", category),
        ("date(starts_at) >= ?", date_from),
        ("date(starts_at) <= ?", date_to),
        ("price >= ?", min_price),
        ("price <= ?", max_price),
    ]:
        if value not in ("", None):
            where.append(clause)
            args.append(value)
    where_sql = f"WHERE {' AND '.join(where)}" if where else ""
    order_sql = SORT_CLAUSES.get(sort_by, "starts_at ASC")
    rows = db.execute(f"SELECT * FROM events {where_sql} ORDER BY {order_sql}", args)
    return [_row_to_event(r) for r in rows]


@router.post("", status_code=201, dependencies=[Depends(admin_user)])
def add(body: EventIn, db=Depends(get_db)):
    return save(db, body)


@router.get("")
@router.get("/search")
def search(
    name: str = "",
    venue: str = "",
    category: str = "",
    date_from: str = "",
    date_to: str = "",
    min_price: float | None = None,
    max_price: float | None = None,
    sort_by: str = "date_asc",
    db=Depends(get_db),
):
    """Upcoming events; every filter is optional. Dates are YYYY-MM-DD (UTC)."""
    return _query_events(db, name, venue, category, date_from, date_to, min_price, max_price, sort_by)


@router.get("/{event_id}")
def get_event(event_id: int, db=Depends(get_db)):
    return find(db, event_id)


@router.put("/{event_id}", dependencies=[Depends(admin_user)])
def update(event_id: int, body: EventIn, db=Depends(get_db)):
    find(db, event_id)
    return save(db, body, event_id)


@router.delete("/{event_id}", status_code=204, dependencies=[Depends(admin_user)])
def delete(event_id: int, db=Depends(get_db)):
    find(db, event_id)
    try:
        with db:
            db.execute("DELETE FROM events WHERE id=?", (event_id,))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Event has bookings and cannot be deleted")


@router.post("/{event_id}/add-seats", dependencies=[Depends(admin_user)])
def add_seats(event_id: int, body: Seats, db=Depends(get_db)):
    find(db, event_id)
    with db:
        db.execute("UPDATE events SET seats = seats + ? WHERE id=?", (body.seats, event_id))
    return find(db, event_id)


@public_router.get("/events")
def public_search(
    name: str = "",
    venue: str = "",
    category: str = "",
    date_from: str = "",
    date_to: str = "",
    min_price: float | None = None,
    max_price: float | None = None,
    sort_by: str = "date_asc",
    db=Depends(get_db),
):
    return _query_events(db, name, venue, category, date_from, date_to, min_price, max_price, sort_by)


@public_router.get("/events/{event_id}")
def public_get_event(event_id: int, db=Depends(get_db)):
    return find(db, event_id)


@public_router.get("/categories")
def public_categories(db=Depends(get_db)):
    rows = db.execute(
        "SELECT category, COUNT(*) AS count FROM events WHERE starts_at > ? GROUP BY lower(category) ORDER BY count DESC, category ASC",
        (now(),),
    )
    return [{"category": r["category"], "count": r["count"]} for r in rows]


@admin_router.get("/events")
def admin_list_events(db=Depends(get_db)):
    rows = db.execute(
        """
        SELECT e.*,
               COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.tickets ELSE 0 END), 0) AS tickets_sold,
               COALESCE(SUM(CASE WHEN b.status = 'confirmed' THEN b.total_price ELSE 0 END), 0) AS revenue
        FROM events e
        LEFT JOIN bookings b ON b.event_id = e.id
        GROUP BY e.id
        ORDER BY e.starts_at DESC
        """
    )
    return [_row_to_event(r) for r in rows]


@admin_router.get("/stats")
def admin_stats(db=Depends(get_db)):
    current_time = now()
    ev_row = db.execute(
        """
        SELECT
            COUNT(*) AS total_events,
            COALESCE(SUM(CASE WHEN starts_at > ? THEN 1 ELSE 0 END), 0) AS upcoming_events,
            COALESCE(SUM(CASE WHEN starts_at > ? THEN seats ELSE 0 END), 0) AS available_seats
        FROM events
        """,
        (current_time, current_time),
    ).fetchone()
    bk_row = db.execute(
        """
        SELECT
            COUNT(*) AS total_bookings,
            COALESCE(SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END), 0) AS confirmed_bookings,
            COALESCE(SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END), 0) AS cancelled_bookings,
            COALESCE(SUM(CASE WHEN status = 'confirmed' THEN tickets ELSE 0 END), 0) AS tickets_sold,
            COALESCE(SUM(CASE WHEN status = 'confirmed' THEN total_price ELSE 0 END), 0) AS total_revenue
        FROM bookings
        """
    ).fetchone()
    return {
        "total_events": ev_row["total_events"],
        "upcoming_events": ev_row["upcoming_events"],
        "available_seats": ev_row["available_seats"],
        "total_bookings": bk_row["total_bookings"],
        "confirmed_bookings": bk_row["confirmed_bookings"],
        "cancelled_bookings": bk_row["cancelled_bookings"],
        "tickets_sold": bk_row["tickets_sold"],
        "total_revenue": round(bk_row["total_revenue"], 2),
    }


@admin_router.get("/bookings")
def admin_bookings(db=Depends(get_db)):
    rows = db.execute(
        """
        SELECT b.*, e.name AS event_name, e.code AS event_code, e.venue, e.category, e.starts_at,
               u.email AS user_email, u.name AS user_name
        FROM bookings b
        JOIN events e ON e.id = b.event_id
        JOIN users u ON u.id = b.user_id
        ORDER BY b.id DESC
        """
    )
    return [dict(r) for r in rows]
