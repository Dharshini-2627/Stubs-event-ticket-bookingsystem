"""Registration, login and token checks."""
import hashlib, hmac, os, secrets, sqlite3
from datetime import datetime, timedelta, timezone
import jwt
from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field
from .db import connect

SECRET = os.getenv("JWT_SECRET") or secrets.token_hex(32)
router = APIRouter(prefix="/api/auth")

def get_db(request: Request):
    conn = connect(request.app.state.db)
    try: yield conn
    finally: conn.close()

class Credentials(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)
    name: str = Field(default="", max_length=100)


class ProfileUpdate(BaseModel):
    name: str = Field(min_length=1, max_length=100)


def _hash(password: str, salt: bytes) -> str:
    return salt.hex() + ":" + hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def _public_user(row) -> dict:
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"] or row["email"].split("@")[0],
        "is_admin": bool(row["is_admin"]),
        "created_at": row["created_at"],
    }


@router.post("/register", status_code=201)
def register(body: Credentials, db=Depends(get_db)):
    now = datetime.now(timezone.utc).isoformat(timespec="seconds")
    name = body.name.strip() or body.email.split("@")[0]
    try:
        with db:
            db.execute(
                "INSERT INTO users(email, password, name, created_at) VALUES(?, ?, ?, ?)",
                (body.email.lower(), _hash(body.password, os.urandom(16)), name, now),
            )
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Email is already registered")
    return {"email": body.email.lower(), "name": name}


@router.post("/login")
def login(body: Credentials, db=Depends(get_db)):
    row = db.execute("SELECT * FROM users WHERE email=?", (body.email.lower(),)).fetchone()
    salt = bytes.fromhex(row["password"].split(":")[0]) if row else b""
    if not row or not hmac.compare_digest(row["password"], _hash(body.password, salt)):
        raise HTTPException(401, "Wrong email or password")
    expires = datetime.now(timezone.utc) + timedelta(hours=8)
    token = jwt.encode({"sub": str(row["id"]), "exp": expires}, SECRET, "HS256")
    return {"token": token, "is_admin": bool(row["is_admin"]), "user": _public_user(row)}


def current_user(request: Request, db=Depends(get_db)):
    try:
        token = request.headers.get("Authorization", "").removeprefix("Bearer ")
        uid = jwt.decode(token, SECRET, algorithms=["HS256"])["sub"]
    except jwt.PyJWTError:
        raise HTTPException(401, "Please log in")
    row = db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not row:
        raise HTTPException(401, "Please log in")
    return row


def admin_user(user=Depends(current_user)):
    if not user["is_admin"]:
        raise HTTPException(403, "Admins only")
    return user


@router.get("/me")
def get_me(user=Depends(current_user)):
    return _public_user(user)


@router.put("/me")
def update_me(body: ProfileUpdate, user=Depends(current_user), db=Depends(get_db)):
    with db:
        db.execute("UPDATE users SET name=? WHERE id=?", (body.name.strip(), user["id"]))
    row = db.execute("SELECT * FROM users WHERE id=?", (user["id"],)).fetchone()
    return _public_user(row)
