from fastapi import APIRouter, HTTPException
import aiosqlite
import database
from models import ActivityIn, ActivityOut

router = APIRouter()


@router.post("", response_model=ActivityOut, status_code=201)
async def log_activity(data: ActivityIn) -> ActivityOut:
    async with aiosqlite.connect(database.DB_PATH) as db:
        db.row_factory = aiosqlite.Row
        cursor = await db.execute(
            "INSERT INTO activities_log (activity, duration_seconds, completed, abandoned) "
            "VALUES (?, ?, ?, ?)",
            (data.activity, data.duration_seconds, int(data.completed), int(data.abandoned)),
        )
        await db.commit()
        async with db.execute(
            "SELECT * FROM activities_log WHERE id = ?", (cursor.lastrowid,)
        ) as c:
            row = await c.fetchone()
    if row is None:
        raise HTTPException(status_code=500, detail="Insert failed")
    return ActivityOut(**dict(row))
