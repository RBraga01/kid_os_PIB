from collections import deque
from contextlib import asynccontextmanager
from time import monotonic
from typing import Literal

import aiosqlite
from fastapi import HTTPException

import database

MAX_WRITES_PER_MINUTE = 60
MAX_HISTORY_ROWS = 10_000
_writes: deque[float] = deque()


async def limit_writes() -> None:
    now = monotonic()
    while _writes and _writes[0] <= now - 60:
        _writes.popleft()
    if len(_writes) >= MAX_WRITES_PER_MINUTE:
        remaining = max(1, int(60 - (now - _writes[0])) + 1)
        raise HTTPException(429, 'Too many kiosk writes', headers={'Retry-After': str(remaining)})
    _writes.append(now)


@asynccontextmanager
async def write_history(table: Literal['activities_log', 'prompts_log', 'sessions']):
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute('BEGIN IMMEDIATE')
        async with db.execute(
            f'SELECT 1 FROM {table} LIMIT 1 OFFSET ?', (MAX_HISTORY_ROWS - 1,),
        ) as cursor:
            if await cursor.fetchone():
                raise HTTPException(409, 'History is full. Clear it from the parent panel.')
        yield db
        await db.commit()
