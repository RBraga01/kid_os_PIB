from fastapi import APIRouter, Depends
from kiosk_writes import limit_writes, write_history
from models import SessionIn

router = APIRouter()


@router.post("", status_code=201, dependencies=[Depends(limit_writes)])
async def log_session(data: SessionIn) -> dict:
    async with write_history('sessions') as db:
        await db.execute(
            "INSERT INTO sessions (duration_seconds) VALUES (?)",
            (data.duration_seconds,),
        )
    return {"success": True}
