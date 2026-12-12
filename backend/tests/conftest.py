import pytest
from datetime import datetime, timedelta, timezone
from fastapi.testclient import TestClient
from app.main import create_app, make_admin

def event(code="E1", days=5, **kw):
    when = datetime.now(timezone.utc) + timedelta(days=days)
    return {"code": code, "name": "Jazz Night", "venue": "Music Academy", "category": "concert",
            "starts_at": when.isoformat(), "price": 250, "seats": 10, **kw}

@pytest.fixture
def db(tmp_path): return str(tmp_path / "t.db")

@pytest.fixture
def client(db): return TestClient(create_app(db))

@pytest.fixture
def login(client, db):
    def _login(email, admin=False):
        cred = {"email": email, "password": "password123"}
        client.post("/api/auth/register", json=cred)
        if admin: make_admin(db, email)
        token = client.post("/api/auth/login", json=cred).json()["token"]
        return {"Authorization": f"Bearer {token}"}
    return _login

@pytest.fixture
def admin(login): return login("admin@x.com", admin=True)

@pytest.fixture
def user(login): return login("user@x.com")
