from fastapi import APIRouter, Depends
from kiosk_writes import limit_writes, write_history
from models import PromptIn

router = APIRouter()


@router.post("", status_code=201, dependencies=[Depends(limit_writes)])
async def log_prompt(data: PromptIn) -> dict:
    async with write_history('prompts_log') as db:
        await db.execute(
            "INSERT INTO prompts_log (prompt, accepted) VALUES (?, ?)",
            (str(data.prompt_id), int(data.accepted)),
        )
    return {"success": True}
