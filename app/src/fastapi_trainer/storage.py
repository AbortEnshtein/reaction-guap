import hashlib
import os
import uuid
from collections.abc import Callable
from pathlib import Path

from fastapi_trainer.config import settings


def sha256_file(path: Path, on_progress: Callable[[float], None]) -> str:
    h = hashlib.sha256()
    total = path.stat().st_size
    done = 0
    with open(path, "rb") as f:
        while chunk := f.read(8 * 1024 * 1024):
            h.update(chunk)
            done += len(chunk)
            on_progress(done / total)
    return h.hexdigest()

def upload_path(upload_id: uuid.UUID) -> Path:
    return settings.media_dir / "uploads" / f"{upload_id}.part"

def frames_dir(video_id: uuid.UUID) -> Path:
    return video_dir(video_id) / "frames"

def evidence_dir(video_id: uuid.UUID) -> Path:
    return video_dir(video_id) / "evidence"

def audio_path(video_id: uuid.UUID) -> Path:
    return video_dir(video_id) / "audio.wav"

def create_sparse_file(path: Path, size: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "wb") as f:
        f.truncate(size)


def write_at(path: Path, offset: int, data: bytes) -> None:
    fd = os.open(path, os.O_WRONLY)
    try:
        written = os.pwrite(fd, data, offset)
        if written != len(data):
            raise OSError(f"записано {written} из {len(data)} байт")
        os.fsync(fd)
    finally:
        os.close(fd)

def video_dir(video_id: uuid.UUID) -> Path:
    return settings.media_dir / "videos" / str(video_id)


def original_path(video_id: uuid.UUID) -> Path:
    return video_dir(video_id) / "original"