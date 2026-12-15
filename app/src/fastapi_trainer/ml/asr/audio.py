import wave
from collections.abc import Iterator
from pathlib import Path

import numpy as np

from fastapi_trainer.media import AUDIO_RATE


def _check(w: wave.Wave_read, path: Path) -> None:
    if (w.getframerate(), w.getnchannels(), w.getsampwidth()) != (AUDIO_RATE, 1, 2):
        raise ValueError(f"{path.name}: нужен WAV {AUDIO_RATE} Гц, моно, 16 бит")


def wav_duration(path: Path) -> float:
    with wave.open(str(path), "rb") as w:
        _check(w, path)
        return w.getnframes() / AUDIO_RATE


def iter_wav(path: Path, window_sec: float) -> Iterator[tuple[float, np.ndarray]]:
    with wave.open(str(path), "rb") as w:
        _check(w, path)
        frames = int(window_sec * AUDIO_RATE)
        offset = 0
        while raw := w.readframes(frames):
            yield offset / AUDIO_RATE, np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
            offset += len(raw) // 2