from fastapi import APIRouter, Depends, HTTPException

from models import PinChangeIn, PinVerifyIn
from parent_access import (
    change_pin, issue_session, record_pin_attempt, require_parent, revoke_session, verify_pin,
)

router = APIRouter()


@router.post("/verify-pin")
async def unlock_parent_panel(data: PinVerifyIn) -> dict:
    await record_pin_attempt()
    generation = await verify_pin(data.pin)
    if generation is None:
        raise HTTPException(status_code=401, detail="Invalid PIN")
    return {"success": True, "token": issue_session(generation)}


@router.put("/pin", dependencies=[Depends(require_parent)])
async def update_pin(data: PinChangeIn) -> dict:
    await record_pin_attempt()
    generation = await change_pin(data.current_pin, data.new_pin)
    if generation is None:
        raise HTTPException(status_code=401, detail="Invalid current PIN")
    return {"success": True, "token": issue_session(generation)}


@router.post("/lock", dependencies=[Depends(require_parent)])
async def lock_parent_panel() -> dict:
    revoke_session()
    return {"success": True}
