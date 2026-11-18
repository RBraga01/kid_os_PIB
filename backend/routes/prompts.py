from fastapi import APIRouter
import aiosqlite
import database
from models import PromptIn

router = APIRouter()


@router.post("", status_code=201)
async def log_prompt(data: PromptIn) -> dict:
    async with aiosqlite.connect(database.DB_PATH) as db:
        await db.execute(
            "INSERT INTO prompts_log (prompt, accepted) VALUES (?, ?)",
            (data.prompt, int(data.accepted)),
        )
        await db.commit()
    return {"success": True}
