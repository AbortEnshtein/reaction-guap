import enum
import uuid
from datetime import datetime

from sqlalchemy import DateTime, Enum, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from fastapi_trainer.db import Base


class FindingKind(enum.StrEnum):
    nsfw = "nsfw"
    profanity = "profanity"

class Finding(Base):
    __tablename__ = "video_findings"

    id: Mapped[int] = mapped_column(primary_key=True)
    video_id: Mapped[uuid.UUID] = mapped_column(
        ForeignKey("videos.id", ondelete="CASCADE"), index=True
    )
    kind: Mapped[FindingKind] = mapped_column(
        Enum(FindingKind, native_enum=False, length=20)
    )
    time_sec: Mapped[float]
    label: Mapped[str] = mapped_column(String(100))
    score: Mapped[float]
    evidence: Mapped[str | None] = mapped_column(String(255))
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )