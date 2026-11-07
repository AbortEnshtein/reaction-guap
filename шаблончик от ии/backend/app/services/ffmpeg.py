"""Обёртка над ffmpeg/ffprobe: сжатие видео, извлечение звука, длительность.

Отдельный модуль, чтобы воркер обработки и сервис видео не дублировали
команды командной строки и параметры кодирования в разных местах.
"""

import logging
import shutil
import subprocess
import time
from collections.abc import Callable
from pathlib import Path

from app.config import settings

logger = logging.getLogger(__name__)

#: Параметры сжатия ffmpeg: H.264 (libx264) + AAC в контейнере MP4.
#: CRF 23 — хороший баланс «качество/размер» для H.264 (диапазон 18–28),
#: preset veryfast — заметно быстрее AV1, подходит для учебных видео.
FFMPEG_COMPRESS_ARGS = [
    "-c:v", "libx264",
    "-preset", "veryfast",
    "-crf", "23",
    "-pix_fmt", "yuv420p",   # гарантирует совместимость с браузерами
    "-c:a", "aac",
    "-b:a", "128k",
    "-movflags", "+faststart",
    "-y",
]


class FfmpegError(RuntimeError):
    """ffmpeg/ffprobe завершился с ошибкой или недоступен."""


def ffmpeg_available() -> bool:
    """True, если ffmpeg установлен в системе."""
    return shutil.which("ffmpeg") is not None


def ffprobe_available() -> bool:
    """True, если ffprobe установлен в системе."""
    return shutil.which("ffprobe") is not None


def _run(
    cmd: list[str],
    timeout: int,
    cancel_check: Callable[[], bool] | None = None,
) -> subprocess.CompletedProcess | None:
    """Запускает внешний процесс и собирает stderr для диагностики.

    Если передан cancel_check и он вернул True, пока процесс ещё работает, —
    процесс принудительно завершается (kill) и возвращается None. Так воркер
    реагирует на отмену задания пользователем даже во время долгого шага.
    """
    process = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
    )
    deadline = time.monotonic() + timeout
    while True:
        if cancel_check is not None and cancel_check():
            process.kill()
            process.wait()
            return None  # отменено — вызывающий сам решит, что делать
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            process.kill()
            process.wait()
            raise subprocess.TimeoutExpired(cmd, timeout)
        try:
            stdout, stderr = process.communicate(timeout=min(0.5, remaining))
            return subprocess.CompletedProcess(cmd, process.returncode, stdout, stderr)
        except subprocess.TimeoutExpired:
            continue  # процесс ещё работает: заново проверим отмену и дедлайн


def get_duration(path: Path) -> float | None:
    """Длительность медиафайла в секундах через ffprobe (None — не вышло)."""
    if not ffprobe_available():
        return None
    try:
        result = subprocess.run(
            [
                "ffprobe", "-v", "error",
                "-show_entries", "format=duration",
                "-of", "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            capture_output=True,
            text=True,
            timeout=30,
        )
        if result.returncode != 0:
            return None
        value = result.stdout.strip().splitlines()[0] if result.stdout.strip() else ""
        return float(value)
    except (ValueError, IndexError, OSError, subprocess.TimeoutExpired):
        return None


def compress(
    source: Path,
    destination: Path,
    cancel_check: Callable[[], bool] | None = None,
) -> bool:
    """Сжимает видео в MP4 (H.264 + AAC). False — ffmpeg недоступен, упал или отменён."""
    if not ffmpeg_available():
        logger.warning("ffmpeg не найден — сжатие пропущено")
        return False
    try:
        result = _run(
            ["ffmpeg", "-i", str(source), *FFMPEG_COMPRESS_ARGS, str(destination)],
            timeout=settings.ffmpeg_timeout_seconds,
            cancel_check=cancel_check,
        )
        if result is None:
            # Сжатие отменено пользователем — временный файл не нужен.
            destination.unlink(missing_ok=True)
            return False
        if result.returncode != 0:
            logger.warning(
                "ffmpeg compress failed for %s:\n%s", source, result.stderr[-2000:]
            )
            destination.unlink(missing_ok=True)
            return False
        return destination.exists()
    except (subprocess.TimeoutExpired, OSError) as exc:
        logger.warning("ffmpeg compress error for %s: %s", source, exc)
        destination.unlink(missing_ok=True)
        return False


def extract_denoised_audio(
    source: Path,
    destination: Path,
    sample_rate: int | None = None,
    channels: int | None = None,
    filter_chain: str | None = None,
    cancel_check: Callable[[], bool] | None = None,
) -> bool:
    """Отделяет звук от видео и очищает его от шума.

    Эффекты:
    * -vn — убирает видеодорожку (остаётся только звук);
    * -ac 1 / -ar 16000 — моно и 16 кГц (оптимально для Vosk и Whisper);
    * -af afftdn + highpass/lowpass — подавление шума и мусора по краям;
    * вывод в WAV — простой формат, который любят все STT-движки.

    False — если ffmpeg недоступен или команда упала.
    """
    if not ffmpeg_available():
        logger.warning("ffmpeg не найден — извлечение звука пропущено")
        return False

    filter_chain = filter_chain or settings.ffmpeg_denoise_audio_filter
    cmd = [
        "ffmpeg", "-i", str(source), "-vn",
        "-ac", str(channels if channels is not None else settings.ffmpeg_audio_channels),
        "-ar", str(sample_rate if sample_rate is not None else settings.ffmpeg_audio_sample_rate),
    ]
    if filter_chain:
        cmd += ["-af", filter_chain]
    cmd += ["-f", "wav", str(destination), "-y"]

    try:
        result = _run(
            cmd,
            timeout=settings.ffmpeg_audio_timeout_seconds,
            cancel_check=cancel_check,
        )
        if result is None:
            # Извлечение отменено пользователем — частичный wav не нужен.
            destination.unlink(missing_ok=True)
            return False
        if result.returncode != 0:
            logger.warning(
                "ffmpeg audio extract failed for %s:\n%s",
                source, result.stderr[-2000:],
            )
            destination.unlink(missing_ok=True)
            return False
        return destination.exists()
    except (subprocess.TimeoutExpired, OSError) as exc:
        logger.warning("ffmpeg audio extract error for %s: %s", source, exc)
        destination.unlink(missing_ok=True)
        return False
