import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from fastapi_trainer.models import FindingKind
from fastapi_trainer.schemas.video import VideoOut


class FindingOut(BaseModel):
    id: int
    kind: FindingKind
    time_sec: float
    label: str
    score: float
    evidence: str | None


class QueueItem(BaseModel):
    id: uuid.UUID
    title: str
    duration_sec: float | None
    created_at: datetime
    owner_name: str
    reasons: list[str]
    topics: list[str]


class ReviewOut(BaseModel):
    video: VideoOut
    owner_name: str
    moderation: dict | None
    findings: list[FindingOut]
    has_original: bool
    reviewed_by: str | None
    reviewed_at: datetime | None


class ReviewIn(BaseModel):
    approve: bool
    reason: str | None = Field(default=None, max_length=500)