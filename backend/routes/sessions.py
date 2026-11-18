from fastapi import APIRouter
import aiosqlite
import database
from models import SessionIn

router = APIRouter()


@router.post("", status_code=201)
async def log_session(data: SessionIn) -> dict:
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT INTO sessions (duration_seconds) VALUES (?)",
            (data.duration_seconds,),
        )
        await db.commit()
    return {"success": True}
