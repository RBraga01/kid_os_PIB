from typing import Annotated, Optional
from pydantic import BaseModel, Field


class HealthOut(BaseModel):
    status: str
    version: str


class ActivityIn(BaseModel):
    activity: str
    duration_seconds: int
    completed: bool = False
    abandoned: bool = False


class ActivityOut(BaseModel):
    id: int
    activity: str
    duration_seconds: Optional[int]
    completed: int
    abandoned: int
    logged_at: str


class StatsOut(BaseModel):
    screen_time_minutes: int
    activities_completed: int
    prompts_accepted: int


class SessionIn(BaseModel):
    duration_seconds: int


Pin = Annotated[str, Field(pattern=r"^[0-9]{4}$")]


class PinVerifyIn(BaseModel):
    pin: Pin


class PinChangeIn(BaseModel):
    current_pin: Pin
    new_pin: Pin


class PromptIn(BaseModel):
    prompt: str
    accepted: bool
