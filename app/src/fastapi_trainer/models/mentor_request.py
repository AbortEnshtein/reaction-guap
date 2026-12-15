import datetime as dt
import enum
import uuid

from sqlalchemy import DateTime, Enum, ForeignKey, String, func
from sqlalchemy.orm import Mapped, mapped_column

from fastapi_trainer.db import Base


class MentorRequestStatus(enum.StrEnum):
    pending = "pending"  # ждёт, пока откликнется ментор
    accepted = "accepted"  # ментор откликнулся — ждём подтверждения автора
    confirmed = "confirmed"  # автор подтвердил — занятие назначено
    rejected = "rejected"  # отказ автора или ментора, заявка закрыта


class MentorRequest(Base):
    """Заявка ученика на занятие с ментором."""

    __tablename__ = "mentor_requests"

    id: Mapped[uuid.UUID] = mapped_column(primary_key=True, default=uuid.uuid4)
    user_id: Mapped[uuid.UUID] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    topic: Mapped[str] = mapped_column(String(50))  # id темы из каталога химии
    description: Mapped[str] = mapped_column(String(2000))  # вопрос ученика
    date: Mapped[dt.date]  # день занятия
    time_from: Mapped[dt.time]  # начало встречи
    time_to: Mapped[dt.time]  # конец встречи
    place: Mapped[str] = mapped_column(String(100))  # корпус
    status: Mapped[MentorRequestStatus] = mapped_column(
        Enum(MentorRequestStatus, native_enum=False, length=20),
        default=MentorRequestStatus.pending,
        server_default=MentorRequestStatus.pending.value,
    )
    who_accepted: Mapped[uuid.UUID | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), index=True
    )
    reject_reason: Mapped[str | None] = mapped_column(String(500))  # отдельно: описание заявки не затираем
    created_at: Mapped[dt.datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
