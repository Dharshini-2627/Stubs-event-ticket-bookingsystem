from conftest import event

def test_register_rejects_duplicate_email(client):
    cred = {"email": "a@x.com", "password": "password123"}
    assert client.post("/api/auth/register", json=cred).status_code == 201
    assert client.post("/api/auth/register", json=cred).status_code == 409

def test_login_rejects_wrong_password(client, user):
    r = client.post("/api/auth/login", json={"email": "user@x.com", "password": "wrongpass1"})
    assert r.status_code == 401

def test_events_require_token_and_admin(client, user):
    assert client.get("/api/events").status_code == 401
    assert client.post("/api/events", json=event(), headers=user).status_code == 403

def test_duplicate_code_rejected_on_add_and_update(client, admin):
    client.post("/api/events", json=event("A"), headers=admin)
    b = client.post("/api/events", json=event("B"), headers=admin).json()
    assert client.post("/api/events", json=event("A"), headers=admin).status_code == 409
    assert client.put(f"/api/events/{b['id']}", json=event("A"), headers=admin).status_code == 409

def test_list_shows_only_upcoming_and_search_filters(client, admin):
    client.post("/api/events", json=event("OLD", days=-1), headers=admin)
    client.post("/api/events", json=event("NEW", price=900), headers=admin)
    assert [e["code"] for e in client.get("/api/events", headers=admin).json()] == ["NEW"]
    find = lambda q: client.get("/api/events/search", params=q, headers=admin).json()
    assert len(find({"name": "jazz", "min_price": 800, "category": "concert"})) == 1
    assert find({"max_price": 100}) == []

def test_update_delete_and_add_seats(client, admin):
    i = client.post("/api/events", json=event(), headers=admin).json()["id"]
    assert client.post(f"/api/events/{i}/add-seats", json={"seats": 50}, headers=admin).json()["seats"] == 60
    assert client.put(f"/api/events/{i}", json=event(name="New"), headers=admin).json()["name"] == "New"
    assert client.delete(f"/api/events/{i}", headers=admin).status_code == 204
    assert client.delete(f"/api/events/{i}", headers=admin).status_code == 404
