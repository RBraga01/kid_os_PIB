import hashlib
import re
import secrets
import time
from collections import deque
from typing import Annotated

import aiosqlite
from fastapi import Header, HTTPException

import database

SESSION_SECONDS = 600
_session: tuple[str, float] | None = None
_attempts: deque[float] = deque(maxlen=5)


def _hash_pin(pin: str, salt: bytes) -> str:
    return hashlib.scrypt(pin.encode(), salt=salt, n=2**14, r=8, p=1).hex()


def _encode_pin(pin: str) -> str:
    if not re.fullmatch(r"[0-9]{4}", pin):
        raise ValueError("PIN must have four digits")
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}:{_hash_pin(pin, salt)}"


def _matches_pin(pin: str, stored: str) -> bool:
    salt, separator, digest = stored.partition(":")
    return bool(separator and secrets.compare_digest(digest, _hash_pin(pin, bytes.fromhex(salt))))


async def _stored_pin(db: aiosqlite.Connection) -> str | None:
    async with db.execute("SELECT value FROM settings WHERE key = 'pin_hash'") as cursor:
        row = await cursor.fetchone()
    return row[0] if row else None


async def verify_pin(pin: str) -> bool:
    async with aiosqlite.connect(database.DB_PATH) as db:
        stored = await _stored_pin(db)
    return bool(stored and _matches_pin(pin, stored))


async def set_local_pin(pin: str) -> None:
    encoded = _encode_pin(pin)
    await database.init_db()
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT OR REPLACE INTO settings (key, value) VALUES ('pin_hash', ?)",
            (encoded,),
        )
        await db.commit()


async def change_pin(current_pin: str, new_pin: str) -> bool:
    async with aiosqlite.connect(database.DB_PATH) as db:
        stored = await _stored_pin(db)
        if not stored or not _matches_pin(current_pin, stored):
            return False
        cursor = await db.execute(
            "UPDATE settings SET value = ? WHERE key = 'pin_hash' AND value = ?",
            (_encode_pin(new_pin), stored),
        )
        await db.commit()
    return cursor.rowcount == 1


def issue_session() -> str:
    global _session
    token = secrets.token_urlsafe(32)
    _session = (token, time.monotonic() + SESSION_SECONDS)
    return token


def revoke_session() -> None:
    global _session
    _session = None


def record_pin_attempt() -> None:
    now = time.monotonic()
    if len(_attempts) == _attempts.maxlen and now - _attempts[0] < 60:
        raise HTTPException(status_code=429, detail="Try again in a minute")
    _attempts.append(now)


async def require_parent(authorization: Annotated[str | None, Header()] = None) -> None:
    if _session and authorization and time.monotonic() < _session[1]:
        if secrets.compare_digest(authorization.encode(), f"Bearer {_session[0]}".encode()):
            return
    raise HTTPException(status_code=401, detail="Parent session required")
