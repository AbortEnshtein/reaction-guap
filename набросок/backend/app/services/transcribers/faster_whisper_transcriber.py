"""Транскрибер на базе Faster-Whisper (CTranslate2).

Точнее Vosk на русской речи, но ощутимо тяжелее: модель small — сотни МБ
и заметная нагрузка на CPU. Модель скачивается автоматически с Hugging Face
при первом использовании (в настройках можно выбрать размер модели).

Инференс на CPU в int8 — самый дешёвый режим из поддерживаемых.
"""

from __future__ import annotations

import logging
import math
import time
from pathlib import Path

from app.config import settings
from app.services.transcribers.base import BaseTranscriber, TranscriptResult

logger = logging.getLogger(__name__)


class FasterWhisperTranscriber(BaseTranscriber):
    """Распознавание через faster-whisper. Модель грузится лениво при первом вызове."""

    engine_name = "faster_whisper"

    def __init__(
        self,
        model_size: str | None = None,
        device: str | None = None,
        compute_type: str | None = None,
        language: str | None = None,
        beam_size: int | None = None,
    ) -> None:
        self.model_size = model_size or settings.whisper_model_size
        self.device = device or settings.whisper_device
        self.compute_type = compute_type or settings.whisper_compute_type
        self.language = language or settings.whisper_language
        self.beam_size = beam_size or settings.whisper_beam_size
        self._model = None
        self._model_error: str | None = None

    def _get_model(self):
        if self._model is not None:
            return self._model
        if self._model_error is not None:
            raise RuntimeError(self._model_error)

        try:
            from faster_whisper import WhisperModel

            logger.info(
                "Загружаем Faster-Whisper (%s, %s, %s)",
                self.model_size, self.device, self.compute_type,
            )
            self._model = WhisperModel(
                self.model_size,
                device=self.device,
                compute_type=self.compute_type,
            )
            return self._model
        except ImportError as exc:
            self._model_error = (
                "Пакет 'faster-whisper' не установлен. Установите его: "
                "uv sync --extra stt-whisper (или pip install faster-whisper). "
                "Примечание: faster-whisper требует Python 3.12/3.13 — "
                "на 3.14 могут отсутствовать готовые wheel-пакеты."
            )
            raise RuntimeError(self._model_error) from exc
        except Exception as exc:  # noqa: BLE001 — понятный текст для воркера
            self._model_error = f"Не удалось загрузить модель Faster-Whisper: {exc}"
            raise RuntimeError(self._model_error) from exc

    def transcribe(self, audio_path: Path) -> TranscriptResult:
        """Распознаёт речь из wav-файла (16 кГц, моно)."""
        model = self._get_model()

        started = time.monotonic()
        # vad_filter=True отбрасывает тишину — меньше нагрузки и точнее результат.
        segments_iterator, info = model.transcribe(
            str(audio_path),
            language=self.language,
            beam_size=self.beam_size,
            vad_filter=True,
        )

        text_parts: list[str] = []
        logprobs: list[float] = []
        for segment in segments_iterator:
            text_parts.append(segment.text.strip())
            if segment.avg_logprob is not None:
                logprobs.append(float(segment.avg_logprob))

        elapsed_ms = int((time.monotonic() - started) * 1000)
        text = " ".join(part for part in text_parts if part).strip()

        avg_logprob = sum(logprobs) / len(logprobs) if logprobs else None
        confidence = math.exp(avg_logprob) if avg_logprob is not None else None

        return TranscriptResult(
            text=text,
            engine=self.engine_name,
            confidence=round(confidence, 4) if confidence is not None else None,
            duration_ms=elapsed_ms,
            extra={
                "segments": len(text_parts),
                "language": getattr(info, "language", None),
                "language_probability": round(
                    float(info.language_probability or 0.0), 4
                ),
                "duration_seconds": getattr(info, "duration", None),
                "model_size": self.model_size,
                "compute_type": self.compute_type,
            },
        )
