"""Базовый интерфейс транскрибера речи."""

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from pathlib import Path


@dataclass
class TranscriptResult:
    """Результат распознавания одним движком."""

    #: Полный текст расшифровки.
    text: str
    #: Имя движка (vosk | faster_whisper).
    engine: str
    #: Средняя уверенность (0..1) или None, если движок её не отдаёт.
    confidence: float | None = None
    #: Время, потраченное на распознавание, в миллисекундах.
    duration_ms: int = 0
    #: Дополнительные метрики (язык, число сегментов и т.п.).
    extra: dict = field(default_factory=dict)


class BaseTranscriber(ABC):
    """Абстрактный транскрибер: получает wav-файл, возвращает текст."""

    #: Имя движка, совпадает со значением настройки stt_engine.
    engine_name: str = "base"

    @abstractmethod
    def transcribe(self, audio_path: Path) -> TranscriptResult:
        """Распознаёт речь в wav-файле (16 кГц, моно, PCM16) в текст."""
