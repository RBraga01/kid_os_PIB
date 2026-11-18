from fastapi import APIRouter, Depends, HTTPException
import aiosqlite
from kiosk_writes import limit_writes, write_history
from models import ActivityIn, ActivityOut

router = APIRouter()


@router.post("", response_model=ActivityOut, status_code=201, dependencies=[Depends(limit_writes)])
async def log_activity(data: ActivityIn) -> ActivityOut:
    async with write_history('activities_log') as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "INSERT INTO activities_log (activity, duration_seconds, completed, abandoned) "
            "VALUES (?, ?, ?, ?)",
            (data.activity, data.duration_seconds, int(data.completed), int(data.abandoned)),
        )
        async with db.execute(
            "SELECT * FROM activities_log WHERE id = ?", (cursor.lastrowid,)
        ) as c:
            row = await c.fetchone()
    if row is None:
        raise HTTPException(status_code=500, detail="Insert failed")
    return ActivityOut(**dict(row))
