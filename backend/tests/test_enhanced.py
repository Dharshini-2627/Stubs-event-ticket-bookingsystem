from conftest import event


def test_public_events_and_categories(client, admin):
    client.post("/api/events", json=event("PUB1", name="Rock Fest", category="Concert", price=500, featured=True), headers=admin)
    client.post("/api/events", json=event("PUB2", name="Tech Day", category="Tech", price=1200), headers=admin)
    res = client.get("/api/public/events", params={"sort_by": "price_desc"})
    assert res.status_code == 200
    items = res.json()
    assert [e["code"] for e in items] == ["PUB2", "PUB1"]
    assert items[1]["featured"] is True

    cats = client.get("/api/public/categories").json()
    assert len(cats) == 2

    ev_id = items[0]["id"]
    detail = client.get(f"/api/public/events/{ev_id}")
    assert detail.status_code == 200
    assert detail.json()["code"] == "PUB2"


def test_user_profile_and_booking_reference(client, admin, user):
    me = client.get("/api/auth/me", headers=user)
    assert me.status_code == 200
    assert "password" not in me.json()

    updated = client.put("/api/auth/me", json={"name": "Dharshini"}, headers=user)
    assert updated.status_code == 200
    assert updated.json()["name"] == "Dharshini"

    ev_id = client.post("/api/events", json=event("REF1", price=300, seats=5), headers=admin).json()["id"]
    booked = client.post(f"/api/events/{ev_id}/book", json={"tickets": 2}, headers=user)
    assert booked.status_code == 201
    data = booked.json()
    assert data["reference"].startswith("STB-")
    assert data["unit_price"] == 300
    assert data["total_price"] == 600


def test_admin_stats_events_and_bookings(client, admin, user):
    ev_id = client.post("/api/events", json=event("ADM1", price=400, seats=10), headers=admin).json()["id"]
    client.post(f"/api/events/{ev_id}/book", json={"tickets": 3}, headers=user)

    assert client.get("/api/admin/stats", headers=user).status_code == 403
    stats = client.get("/api/admin/stats", headers=admin).json()
    assert stats["total_events"] == 1
    assert stats["upcoming_events"] == 1
    assert stats["tickets_sold"] == 3
    assert stats["available_seats"] == 7
    assert stats["total_revenue"] == 1200

    all_events = client.get("/api/admin/events", headers=admin).json()
    assert len(all_events) == 1
    assert all_events[0]["tickets_sold"] == 3

    all_bookings = client.get("/api/admin/bookings", headers=admin).json()
    assert len(all_bookings) == 1
    assert all_bookings[0]["user_email"] == "user@x.com"
