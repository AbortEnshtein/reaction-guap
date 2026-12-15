import enum
import uuid
from datetime import datetime

from sqlalchemy import BigInteger, DateTime, Enum, ForeignKey, Index, String, func
from sqlalchemy.dialects.postgresql import ARRAY, JSONB
from sqlalchemy.orm import Mapped, mapped_column

from fastapi_trainer.db import Base


class VideoStatus(enum.StrEnum):
    uploaded = "uploaded"
    processing = "processing"
    needs_review = "needs_review"
    approved = "approved"
    rejected = "rejected"
    failed = "failed"
    canceled = "canceled"

class Video(Base):
    __tablename__ = "videos"
    __table_args__ = (Index("ix_videos_topics", "topics", postgresql_using="gin"),)
     
    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    owner_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("users.id", ondelete="CASCADE"), index=True
    )
    title: Mapped[str] = mapped_column(String(200))
    original_filename: Mapped[str] = mapped_column(String(255))
    size: Mapped[int] = mapped_column(BigInteger)
    duration_sec: Mapped[float]
    width: Mapped[int]
    height: Mapped[int]
    video_codec: Mapped[str] = mapped_column(String(50))
    has_audio: Mapped[bool]
    status: Mapped[VideoStatus] = mapped_column(
        Enum(VideoStatus, native_enum=False, length=20),
        default=VideoStatus.uploaded,
        server_default=VideoStatus.uploaded.value,
        index=True,
    )
    step: Mapped[str | None] = mapped_column(String(100))
    progress: Mapped[int | None]
    reject_reason: Mapped[str | None] = mapped_column(String(500))
    sha256: Mapped[str | None] = mapped_column(String(64), index=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    attempts: Mapped[int] = mapped_column(default=0, server_default="0")
    topics: Mapped[list[str]] = mapped_column(ARRAY(String(50)), default=list, server_default="{}")
    moderation: Mapped[dict | None] = mapped_column(JSONB)
    reviewed_by_id: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL")
    )
    reviewed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    fail_reason: Mapped[str | None] = mapped_column(String(300))
    