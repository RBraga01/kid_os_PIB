import hashlib
import re
import secrets
import time
from typing import Annotated

import aiosqlite
from fastapi import Header, HTTPException

import database

SESSION_SECONDS = 600
_session: tuple[str, float, str] | None = None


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


async def verify_pin(pin: str) -> str | None:
    async with aiosqlite.connect(database.DB_PATH) as db:
        stored = await _stored_pin(db)
    return stored if stored and _matches_pin(pin, stored) else None


async def set_local_pin(pin: str) -> None:
    encoded = _encode_pin(pin)
    await database.init_db()
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT OR REPLACE INTO settings (key, value) VALUES ('pin_hash', ?)",
            (encoded,),
        )
        await db.execute("DELETE FROM pin_attempts")
        await db.commit()
    revoke_session()


async def change_pin(current_pin: str, new_pin: str) -> str | None:
    async with aiosqlite.connect(database.DB_PATH) as db:
        stored = await _stored_pin(db)
        if not stored or not _matches_pin(current_pin, stored):
            return None
        replacement = _encode_pin(new_pin)
        cursor = await db.execute(
            "UPDATE settings SET value = ? WHERE key = 'pin_hash' AND value = ?",
            (replacement, stored),
        )
        await db.commit()
    if cursor.rowcount != 1:
        return None
    revoke_session()
    return replacement


def issue_session(pin_generation: str) -> str:
    global _session
    token = secrets.token_urlsafe(32)
    _session = (token, time.monotonic() + SESSION_SECONDS, pin_generation)
    return token


def revoke_session() -> None:
    global _session
    _session = None


async def record_pin_attempt() -> None:
    now = time.time()
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute("BEGIN IMMEDIATE")
        await db.execute("DELETE FROM pin_attempts WHERE attempted_at <= ?", (now - 60,))
        async with db.execute("SELECT COUNT(*) FROM pin_attempts") as cursor:
            count = (await cursor.fetchone())[0]
        if count >= 5:
            raise HTTPException(status_code=429, detail="Try again in a minute")
        await db.execute("INSERT INTO pin_attempts VALUES (?)", (now,))
        await db.commit()


async def require_parent(authorization: Annotated[str | None, Header()] = None) -> None:
    session = _session
    if session and authorization and time.monotonic() < session[1]:
        if secrets.compare_digest(authorization.encode(), f"Bearer {session[0]}".encode()):
            async with aiosqlite.connect(database.DB_PATH) as db:
                stored = await _stored_pin(db)
            if stored == session[2] and _session is session and time.monotonic() < session[1]:
                return
    raise HTTPException(status_code=401, detail="Parent session required")
