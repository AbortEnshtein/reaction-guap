import uuid
from datetime import datetime

from pydantic import BaseModel

from fastapi_trainer.models.video import VideoStatus


class VideoOut(BaseModel):
    id: uuid.UUID
    title: str
    status: VideoStatus
    step: str | None
    progress: int | None
    duration_sec: float | None
    reject_reason: str | None
    created_at: datetime
    topics: list[str]
    fail_reason: str | None