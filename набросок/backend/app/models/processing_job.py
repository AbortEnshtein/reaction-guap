"""Модель задания обработки видео (таблица processing_jobs).

Это и есть «очередь»: воркер забирает задания со статусом pending по одному
(FOR UPDATE SKIP LOCKED), обрабатывает по этапам и закрывает задание.
"""

from datetime import datetime

from sqlalchemy import DateTime, ForeignKey, Integer, String, Text, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

#: Статусы задания в очереди.
JOB_PENDING = "pending"        # ждёт обработки
JOB_PROCESSING = "processing"  # обрабатывается воркером
JOB_DONE = "done"              # обработано успешно
JOB_FAILED = "failed"          # обработка окончательно не удалась
JOB_CANCELED = "canceled"      # отменено пользователем (терминальное состояние)

#: Порядок шагов обработки — используется для прогресс-бара на фронтенде.
PROCESSING_STEPS = [
    "compressing",        # сжатие видео (AV1 + AAC)
    "extracting_audio",   # отделение звука и шумоподавление
    "transcribing",       # распознавание речи в текст
    "analyzing",          # GigaChat: предметная область + теги
]


class ProcessingJob(Base):
    """Задание на обработку одного видео: сжатие → аудио → STT → анализ."""

    __tablename__ = "processing_jobs"
    __table_args__ = (UniqueConstraint("video_id", name="uq_processing_jobs_video_id"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    video_id: Mapped[int] = mapped_column(
        ForeignKey("videos.id", ondelete="CASCADE"), nullable=False
    )
    #: pending | processing | done | failed
    status: Mapped[str] = mapped_column(String(20), default=JOB_PENDING, index=True)
    #: Текущий шаг (compressing | extracting_audio | transcribing | analyzing)
    step: Mapped[str | None] = mapped_column(String(40), nullable=True)
    #: Сколько раз задание пытались выполнить (защита от вечного цикла).
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    #: Текст последней ошибки, если статус failed.
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    started_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    finished_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    def __repr__(self) -> str:
        return f"<ProcessingJob id={self.id} video_id={self.video_id} status={self.status!r}>"
