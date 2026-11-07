"""Схемы видео: что принимаем и что отдаём наружу."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class VideoCreate(BaseModel):
    """Метаданные видео, которые передаются вместе с файлом."""

    title: str = Field(min_length=1, max_length=255, description="Название видео")
    description: str | None = Field(
        default=None, max_length=1000, description="Описание (необязательно)"
    )


class VideoRead(BaseModel):
    """Видео в ответах API.

    Поля queue_position и estimated_seconds не хранятся в БД — их вычисляет
    роутер на основе состояния очереди обработки.
    """

    model_config = ConfigDict(from_attributes=True)  # читаем из SQLAlchemy-модели

    id: int
    title: str
    description: str | None
    filename: str
    content_type: str
    size: int
    created_at: datetime

    # --- Обработка --------------------------------------------------------
    #: pending | processing | done | failed
    status: str
    #: Текущий шаг воркера (compressing | extracting_audio | transcribing | analyzing)
    step: str | None = None
    #: Текст ошибки, если status == failed.
    error_message: str | None = None
    #: Длительность видео в секундах.
    duration_seconds: float | None = None
    #: Когда обработка завершилась.
    processed_at: datetime | None = None

    # --- Результаты обработки ---------------------------------------------
    #: Расшифровка речи (выбранным движком).
    transcription: str | None = None
    #: Движок распознавания (vosk | faster_whisper).
    transcription_engine: str | None = None
    #: Средняя уверенность распознавания (0..1).
    transcription_confidence: float | None = None
    #: Сравнение движков: {engine: {text, confidence, ...}} — если включено.
    stt_results: dict | None = None
    #: Предметная область видео (или "неопределено").
    subject_area: str | None = None
    #: Простые повторяемые теги.
    tags: list[str] | None = None

    # --- Очередь (вычисляется роутером) -------------------------------------
    #: Сколько видео стоят в очереди перед этим.
    queue_position: int = 0
    #: Примерное время до готовности в секундах (0 — если не в очереди).
    estimated_seconds: int = 0
