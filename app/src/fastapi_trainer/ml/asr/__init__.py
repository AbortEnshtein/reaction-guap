import functools
from collections.abc import Callable
from dataclasses import dataclass
from pathlib import Path
from typing import Protocol

from fastapi_trainer.config import settings
from fastapi_trainer.ml import load_backend


@dataclass(frozen=True)
class Segment:
    start: float  # секунды от начала
    end: float
    text: str


@dataclass(frozen=True)
class Transcript:
    model: str
    language: str
    segments: list[Segment]


class SpeechRecognizer(Protocol):
    name: str

    def transcribe(
        self, wav: Path, on_progress: Callable[[float], None]
    ) -> Transcript: ...


BACKENDS = {
    "whisper": "fastapi_trainer.ml.asr.whisper_backend:WhisperRecognizer",
    "fake": "fastapi_trainer.ml.asr.fake:FakeRecognizer",
}


@functools.cache
def get_recognizer() -> SpeechRecognizer:
    return load_backend(BACKENDS, settings.asr_backend, "ASR_BACKEND")