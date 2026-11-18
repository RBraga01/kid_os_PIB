from datetime import datetime, timezone
from fastapi import APIRouter, Depends
import aiosqlite
import database
from models import StatsOut
from parent_access import require_parent

router = APIRouter(dependencies=[Depends(require_parent)])


@router.get("/today", response_model=StatsOut)
async def stats_today() -> StatsOut:
    today = datetime.now(timezone.utc).date().isoformat()
    async with aiosqlite.connect(database.DB_PATH) as db:
        async with db.execute(
            "SELECT COUNT(*) FROM activities_log WHERE completed = 1 AND date(logged_at) = ?",
            (today,),
        ) as c:
            activities_completed: int = (await c.fetchone())[0]

        async with db.execute(
            "SELECT COUNT(*) FROM prompts_log WHERE accepted = 1 AND date(logged_at) = ?",
            (today,),
        ) as c:
            prompts_accepted: int = (await c.fetchone())[0]

        async with db.execute(
            "SELECT COALESCE(SUM(duration_seconds), 0) FROM sessions WHERE date(ended_at) = ?",
            (today,),
        ) as c:
            screen_time_seconds: int = (await c.fetchone())[0]

    return StatsOut(
        activities_completed=activities_completed,
        prompts_accepted=prompts_accepted,
        screen_time_minutes=screen_time_seconds // 60,
    )
