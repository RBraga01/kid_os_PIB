from typing import Annotated, Literal, Optional
from pydantic import BaseModel, ConfigDict, Field, StrictBool


class HealthOut(BaseModel):
    status: str
    version: str


class LogInput(BaseModel):
    model_config = ConfigDict(extra='forbid')


class ActivityIn(LogInput):
    activity: Literal['colours', 'animals', 'bubble-pop', 'memory-cards', 'counting']
    duration_seconds: int = Field(ge=0, le=3600, strict=True)
    completed: StrictBool = False
    abandoned: StrictBool = False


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


class SessionIn(LogInput):
    duration_seconds: int = Field(ge=0, le=86400, strict=True)


Pin = Annotated[str, Field(pattern=r"^[0-9]{4}$")]


class PinVerifyIn(BaseModel):
    pin: Pin


class PinChangeIn(BaseModel):
    current_pin: Pin
    new_pin: Pin


class PromptIn(LogInput):
    prompt_id: int = Field(ge=0, le=7, strict=True)
    accepted: StrictBool
