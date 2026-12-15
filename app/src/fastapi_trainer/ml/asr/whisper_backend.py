from collections.abc import Callable
from pathlib import Path

from faster_whisper import WhisperModel

from fastapi_trainer.config import settings
from fastapi_trainer.media import AUDIO_RATE
from fastapi_trainer.ml.asr import Segment, Transcript
from fastapi_trainer.ml.asr.audio import iter_wav, wav_duration

WINDOW_SEC = 10 * 60

class WhisperRecognizer:
    def __init__(self) -> None:
        self.name = f"whisper-{settings.asr_model}"
        self._model = WhisperModel(
            settings.asr_model,
            device=settings.asr_device,
            compute_type=settings.asr_compute_type,
            cpu_threads=settings.asr_threads,
            download_root=str(settings.models_dir / "whisper"),
            local_files_only=True
        )

    def transcribe(
        self, wav: Path, on_progress: Callable[[float], None]
    ) -> Transcript:
        duration = wav_duration(wav)
        segments = []
        for offset, audio in iter_wav(wav, WINDOW_SEC):
            parts, _info = self._model.transcribe(
                audio,
                language="ru",
                vad_filter=True,
                condition_on_previous_text=False,
            )
            for p in parts:
                segments.append(
                    Segment(offset + p.start, offset + p.end, p.text.strip())
                )
                on_progress(min((offset + p.end) / duration, 1.0))
        return Transcript(model=self.name, language="ru", segments=segments)