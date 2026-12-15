import wave
from collections.abc import Callable
from pathlib import Path

from fastapi_trainer.config import settings
from fastapi_trainer.ml.asr import Segment, Transcript

FAKE_SEGMENT_SEC = 5.0


class FakeRecognizer:
    name = "fake"

    def transcribe(
        self, wav: Path, on_progress: Callable[[float], None]
    ) -> Transcript:
        with wave.open(str(wav), "rb") as w:
            duration = w.getnframes() / w.getframerate()

        segments = []
        start = 0.0
        while start < duration:
            end = min(start + FAKE_SEGMENT_SEC, duration)
            segments.append(Segment(start, end, settings.asr_fake_text))
            on_progress(end / duration)
            start = end
        return Transcript(model=self.name, language="ru", segments=segments)