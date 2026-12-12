"""Event listing, search and admin management."""
import sqlite3
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StrictInt
from .auth import admin_user, current_user, get_db

router = APIRouter(prefix="/api/events", dependencies=[Depends(current_user)])

class EventIn(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    code: str = Field(min_length=1)
    name: str = Field(min_length=1)
    venue: str = Field(min_length=1)
    category: str = Field(min_length=1)
    starts_at: AwareDatetime
    price: float = Field(ge=0, allow_inf_nan=False)
    seats: StrictInt = Field(ge=0)

class Seats(BaseModel):
    seats: StrictInt = Field(ge=1)

def utc(value: datetime) -> str:
    """Fixed-width UTC text, so string comparison matches time order."""
    return value.astimezone(timezone.utc).isoformat(timespec="seconds")

def now() -> str: return utc(datetime.now(timezone.utc))

def find(db, event_id: int) -> dict:
    row = db.execute("SELECT * FROM events WHERE id=?", (event_id,)).fetchone()
    if not row: raise HTTPException(404, "Event not found")
    return dict(row)

def save(db, body: EventIn, event_id: int | None = None) -> dict:
    values = body.model_dump() | {"starts_at": utc(body.starts_at)}
    cols = ", ".join(values)
    marks = ", ".join("?" * len(values))
    sql = (f"INSERT INTO events({cols}) VALUES({marks})" if event_id is None
           else f"UPDATE events SET ({cols}) = ({marks}) WHERE id={int(event_id)}")
    try:
        with db: cur = db.execute(sql, list(values.values()))
    except sqlite3.IntegrityError:
        raise HTTPException(409, f"Event code '{body.code}' already exists")
    return find(db, event_id or cur.lastrowid)

@router.post("", status_code=201, dependencies=[Depends(admin_user)])
def add(body: EventIn, db=Depends(get_db)): return save(db, body)

@router.get("")
@router.get("/search")
def search(name: str = "", venue: str = "", category: str = "", date_from: str = "", date_to: str = "",
           min_price: float | None = None, max_price: float | None = None, db=Depends(get_db)):
    """Upcoming events; every filter is optional. Dates are YYYY-MM-DD (UTC)."""
    where, args = ["starts_at > ?"], [now()]
    for clause, value in [("instr(lower(name), lower(?))", name), ("instr(lower(venue), lower(?))", venue),
                          ("lower(category) = lower(?)", category), ("date(starts_at) >= ?", date_from),
                          ("date(starts_at) <= ?", date_to), ("price >= ?", min_price), ("price <= ?", max_price)]:
        if value not in ("", None):
            where.append(clause)
            args.append(value)
    rows = db.execute(f"SELECT * FROM events WHERE {' AND '.join(where)} ORDER BY starts_at", args)
    return [dict(r) for r in rows]

@router.put("/{event_id}", dependencies=[Depends(admin_user)])
def update(event_id: int, body: EventIn, db=Depends(get_db)):
    find(db, event_id)
    return save(db, body, event_id)

@router.delete("/{event_id}", status_code=204, dependencies=[Depends(admin_user)])
def delete(event_id: int, db=Depends(get_db)):
    find(db, event_id)
    try:
        with db: db.execute("DELETE FROM events WHERE id=?", (event_id,))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Event has bookings and cannot be deleted")

@router.post("/{event_id}/add-seats", dependencies=[Depends(admin_user)])
def add_seats(event_id: int, body: Seats, db=Depends(get_db)):
    find(db, event_id)
    with db: db.execute("UPDATE events SET seats = seats + ? WHERE id=?", (body.seats, event_id))
    return find(db, event_id)
