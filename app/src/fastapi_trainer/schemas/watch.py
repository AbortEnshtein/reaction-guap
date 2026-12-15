import uuid
from datetime import datetime

from pydantic import BaseModel

from fastapi_trainer.models import Video


class PublicVideo(BaseModel):
    id: uuid.UUID
    title: str
    duration_sec: float | None
    author: str
    created_at: datetime
    topics: list[str]

    @classmethod
    def of(cls, video: Video, author: str) -> "PublicVideo":
        return cls(
            id=video.id, title=video.title, duration_sec=video.duration_sec,
            author=author, created_at=video.created_at, topics=video.topics,
        )


class TopicVideosOut(BaseModel):
    total: int  # всего роликов с темой — для «показано 24 из 57»
    items: list[PublicVideo]