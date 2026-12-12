import pytest
from conftest import event

def make(client, admin, **kw):
    return client.post("/api/events", json=event(**kw), headers=admin).json()["id"]

def seats(client, admin): return client.get("/api/events", headers=admin).json()[0]["seats"]

def book(client, who, i, n): return client.post(f"/api/events/{i}/book", json={"tickets": n}, headers=who)

def test_booking_records_total_and_reduces_seats(client, admin, user):
    i = make(client, admin)
    r = book(client, user, i, 2)
    assert r.status_code == 201
    assert (r.json()["total_price"], r.json()["status"], seats(client, admin)) == (500, "confirmed", 8)
    mine = client.get("/api/bookings/me", headers=user).json()
    assert mine[0]["event_name"] == "Jazz Night" and mine[0]["cancellable"]

@pytest.mark.parametrize("bad", [0, -1, 1.5, "2", True, 11, None])
def test_invalid_ticket_count_changes_nothing(client, admin, user, bad):
    i = make(client, admin)
    assert book(client, user, i, bad).status_code in (409, 422)
    assert seats(client, admin) == 10

def test_past_event_cannot_be_booked(client, admin, user):
    i = make(client, admin, days=-1)
    assert book(client, user, i, 1).status_code == 409

def test_only_owner_cancels_once_and_seats_return(client, admin, user, login):
    i = make(client, admin)
    b = book(client, user, i, 3).json()["id"]
    cancel = lambda who: client.post(f"/api/bookings/{b}/cancel", headers=who).status_code
    assert cancel(login("other@x.com")) == 403
    assert cancel(user) == 200
    assert cancel(user) == 409
    assert seats(client, admin) == 10

def test_cannot_cancel_after_event_starts(client, admin, user):
    i = make(client, admin)
    b = book(client, user, i, 1).json()["id"]
    client.put(f"/api/events/{i}", json=event(days=-1), headers=admin)
    assert client.post(f"/api/bookings/{b}/cancel", headers=user).status_code == 409
