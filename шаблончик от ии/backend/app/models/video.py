"""Модель видеофайла (таблица videos)."""

from datetime import datetime

from sqlalchemy import JSON, DateTime, Float, ForeignKey, Integer, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base

#: Статусы видео для фронтенда (агрегируются из статуса задания очереди).
VIDEO_PENDING = "pending"        # стоит в очереди на обработку
VIDEO_PROCESSING = "processing"  # обрабатывается воркером
VIDEO_DONE = "done"              # полностью обработано
VIDEO_FAILED = "failed"          # обработка не удалась
VIDEO_CANCELED = "canceled"      # обработка отменена пользователем (файл сохранён)

#: Единое сообщение об отмене — для видео, задания и ответа API.
VIDEO_CANCELED_MESSAGE = "Обработка отменена пользователем"


class Video(Base):
    """Видеофайл, загруженный пользователем."""

    __tablename__ = "videos"

    id: Mapped[int] = mapped_column(primary_key=True)
    title: Mapped[str] = mapped_column(String(255))
    description: Mapped[str | None] = mapped_column(String(1000), nullable=True)
    # Оригинальное имя файла — как его назвал пользователь
    filename: Mapped[str] = mapped_column(String(255))
    # Уникальное имя на диске (uuid + расширение), чтобы не было коллизий
    stored_name: Mapped[str] = mapped_column(String(255), unique=True)
    content_type: Mapped[str] = mapped_column(String(100))
    size: Mapped[int] = mapped_column(Integer)
    # Автор загрузки (опционально: загрузка возможна и без авторизации)
    user_id: Mapped[int | None] = mapped_column(
        ForeignKey("users.id", ondelete="SET NULL"), nullable=True
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )

    # --- Обработка -------------------------------------------------------
    #: pending | processing | done | failed (агрегированный статус для API)
    status: Mapped[str] = mapped_column(
        String(20), default=VIDEO_PENDING, index=True
    )
    #: Текущий шаг воркера (для прогресс-бара на фронтенде).
    step: Mapped[str | None] = mapped_column(String(40), nullable=True)
    #: Сообщение об ошибке, если status == failed.
    error_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    #: Длительность видео в секундах (из ffprobe, заполняется при загрузке).
    duration_seconds: Mapped[float | None] = mapped_column(Float, nullable=True)

    # --- Извлечённый звук -------------------------------------------------
    #: Имя wav-файла с очищенным звуком (16 кГц, моно) в audio_dir.
    audio_stored_name: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # --- Транскрипция -----------------------------------------------------
    #: Итоговый текст расшифровки выбранным движком.
    transcription: Mapped[str | None] = mapped_column(Text, nullable=True)
    #: Какой движок распознавал: vosk | faster_whisper.
    transcription_engine: Mapped[str | None] = mapped_column(String(40), nullable=True)
    #: Средняя уверенность распознавания (0..1 или null).
    transcription_confidence: Mapped[float | None] = mapped_column(
        Float, nullable=True
    )
    #: Технические метрики распознавания (время, число сегментов и т.п.).
    stt_metrics: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    #: Результаты сравнения движков, если включено stt_compare_both=True.
    stt_results: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    # --- Анализ GigaChat ---------------------------------------------------
    #: Предметная область видео (или "неопределено").
    subject_area: Mapped[str | None] = mapped_column(String(255), nullable=True)
    #: Простые теги видео (список строк).
    tags: Mapped[list | None] = mapped_column(JSON, nullable=True)

    #: Когда обработка завершилась.
    processed_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True), nullable=True
    )

    def __repr__(self) -> str:
        return f"<Video id={self.id} title={self.title!r} status={self.status!r}>"
