"""Booking and cancellation. Conditional UPDATEs prevent overselling and double cancels."""
import secrets
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field, StrictInt
from .auth import current_user, get_db
from .events import find, now

router = APIRouter(prefix="/api")


class Tickets(BaseModel):
    tickets: StrictInt = Field(ge=1)


@router.post("/events/{event_id}/book", status_code=201)
def book(event_id: int, body: Tickets, user=Depends(current_user), db=Depends(get_db)):
    ev = find(db, event_id)
    if ev["starts_at"] <= now():
        raise HTTPException(409, "This event has already started")
    reference = f"STB-{secrets.token_hex(3).upper()}"
    with db:
        taken = db.execute(
            "UPDATE events SET seats = seats - ? WHERE id=? AND seats >= ?",
            (body.tickets, event_id, body.tickets),
        )
        if not taken.rowcount:
            raise HTTPException(409, "Not enough seats available")
        price = find(db, event_id)["price"]
        record = {
            "user_id": user["id"],
            "event_id": event_id,
            "tickets": body.tickets,
            "total_price": round(price * body.tickets, 2),
            "booked_at": now(),
            "reference": reference,
            "unit_price": price,
        }
        cur = db.execute(
            "INSERT INTO bookings(user_id,event_id,tickets,total_price,booked_at,reference,unit_price) VALUES(?,?,?,?,?,?,?)",
            list(record.values()),
        )
    return record | {
        "id": cur.lastrowid,
        "status": "confirmed",
        "event_name": ev["name"],
        "venue": ev["venue"],
        "category": ev["category"],
        "starts_at": ev["starts_at"],
    }


@router.get("/bookings/me")
def mine(user=Depends(current_user), db=Depends(get_db)):
    rows = db.execute(
        "SELECT b.*, e.name event_name, e.code event_code, e.venue, e.category, e.starts_at FROM bookings b "
        "JOIN events e ON e.id=b.event_id WHERE b.user_id=? ORDER BY b.id DESC",
        (user["id"],),
    )
    return [dict(r) | {"cancellable": r["status"] == "confirmed" and r["starts_at"] > now()} for r in rows]


@router.post("/bookings/{booking_id}/cancel")
def cancel(booking_id: int, user=Depends(current_user), db=Depends(get_db)):
    booking = db.execute("SELECT * FROM bookings WHERE id=?", (booking_id,)).fetchone()
    if not booking:
        raise HTTPException(404, "Booking not found")
    if booking["user_id"] != user["id"]:
        raise HTTPException(403, "This is not your booking")
    if find(db, booking["event_id"])["starts_at"] <= now():
        raise HTTPException(409, "The event has already started")
    with db:
        done = db.execute(
            "UPDATE bookings SET status='cancelled' WHERE id=? AND status='confirmed'",
            (booking_id,),
        )
        if not done.rowcount:
            raise HTTPException(409, "Booking is already cancelled")
        db.execute(
            "UPDATE events SET seats = seats + ? WHERE id=?",
            (booking["tickets"], booking["event_id"]),
        )
    return {"id": booking_id, "status": "cancelled"}
