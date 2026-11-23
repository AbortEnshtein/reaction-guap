"""Транскрибация речи в текст: общий интерфейс и реализации.

Сейчас доступны два локальных движка — Vosk (лёгкий, малый вес модели)
и Faster-Whisper (точнее, но тяжелее). Выбор движка — настройка `stt_engine`
в конфиге; оба движка можно прогнать одновременно (stt_compare_both=true),
чтобы сравнить результат и выбрать оптимальный по нагрузке.
"""

from __future__ import annotations

from app.config import settings
from app.services.transcribers.base import BaseTranscriber, TranscriptResult
from app.services.transcribers.faster_whisper_transcriber import (
    FasterWhisperTranscriber,
)
from app.services.transcribers.vosk_transcriber import VoskTranscriber

__all__ = [
    "BaseTranscriber",
    "TranscriptResult",
    "VoskTranscriber",
    "FasterWhisperTranscriber",
    "get_transcriber",
    "get_available_engines",
]


def get_transcriber(engine: str | None = None) -> BaseTranscriber:
    """Создаёт транскрибер по имени движка (по умолчанию — из настроек)."""
    engine = (engine or settings.stt_engine).lower()
    if engine == "vosk":
        return VoskTranscriber()
    if engine == "faster_whisper":
        return FasterWhisperTranscriber()
    raise ValueError(
        f"Неизвестный движок распознавания {engine!r}. "
        "Допустимые: 'vosk', 'faster_whisper'"
    )


def get_available_engines() -> list[str]:
    """Список названий движков (для сравнения в воркере)."""
    return ["vosk", "faster_whisper"]
