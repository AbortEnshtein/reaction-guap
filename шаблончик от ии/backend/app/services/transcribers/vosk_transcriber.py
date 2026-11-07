"""Транскрибер на базе Vosk — лёгкий локальный движок распознавания речи.

Vosk работает офлайн по модели (для русской речи — vosk-model-small-ru, ~45 МБ).
Модель скачивается автоматически при первом использовании, если её нет.

Внимание: пакет `vosk` — изолированная зависимость (см. optional-dependencies
в pyproject.toml). Если пакет не установлен, транскрибер поднимет понятную
ошибку, которую воркер запишет в failed-статус видео.
"""

from __future__ import annotations

import json
import logging
import shutil
import time
import urllib.request
import wave
import zipfile
from pathlib import Path

from app.config import settings
from app.services.transcribers.base import BaseTranscriber, TranscriptResult

logger = logging.getLogger(__name__)

#: Сколько раз в секунду опрашиваем vosk при сборке текста (не влияет на качество).
_READ_FRAMES = 4000


def _download_model(model_dir: Path) -> None:
    """Скачивает и распаковывает модель Vosk, если её ещё нет на диске."""
    if settings.vosk_model_url == "":
        raise RuntimeError(
            f"Модель Vosk не найдена в {model_dir} и не задан vosk_model_url "
            "для автоматической загрузки. Скачайте модель вручную."
        )
    model_dir.parent.mkdir(parents=True, exist_ok=True)
    zip_path = model_dir.parent / f"{model_dir.name}.zip"
    logger.info("Скачиваем модель Vosk: %s …", settings.vosk_model_url)
    try:
        urllib.request.urlretrieve(settings.vosk_model_url, zip_path)
        with zipfile.ZipFile(zip_path) as archive:
            archive.extractall(model_dir.parent)
    finally:
        zip_path.unlink(missing_ok=True)

    # Архив обычно распаковывается в каталог с именем модели. Если нет —
    # ищем внутри подкаталог, содержащий файл am/final.mdl.
    if not (model_dir / "am" / "final.mdl").exists():
        candidate = next(
            (
                p
                for p in model_dir.parent.iterdir()
                if p.is_dir() and (p / "am" / "final.mdl").exists()
            ),
            None,
        )
        if candidate is not None and candidate != model_dir:
            if model_dir.exists():  # защита от частично созданного каталога
                shutil.rmtree(model_dir)
            candidate.rename(model_dir)


class VoskTranscriber(BaseTranscriber):
    """Распознавание через vosk-api. Модель загружается лениво при первом вызове."""

    engine_name = "vosk"

    def __init__(self) -> None:
        self._model = None
        self._model_error: str | None = None

    def _ensure_available(self) -> None:
        """Проверяет доступность пакета vosk и наличие модели."""
        if self._model is not None:
            return
        if self._model_error is not None:
            raise RuntimeError(self._model_error)

        try:
            import vosk  # noqa: F401
        except ImportError as exc:
            self._model_error = _vosk_not_installed_message()
            raise RuntimeError(self._model_error) from exc

        model_dir = Path(settings.vosk_model_dir)
        if not (model_dir / "am" / "final.mdl").exists():
            try:
                _download_model(model_dir)
            except Exception as exc:  # noqa: BLE001 — хотим дать пользователю текст
                self._model_error = f"Не удалось подготовить модель Vosk: {exc}"
                raise RuntimeError(self._model_error) from exc

        try:
            from vosk import Model

            logger.info("Загружаем модель Vosk из %s", model_dir)
            self._model = Model(str(model_dir))
        except Exception as exc:  # noqa: BLE001
            self._model_error = f"Не удалось загрузить модель Vosk: {exc}"
            raise RuntimeError(self._model_error) from exc

    def transcribe(self, audio_path: Path) -> TranscriptResult:
        """Распознаёт речь из wav-файла (PCM16, моно; частота из контейнера)."""
        self._ensure_available()

        try:
            import vosk  # noqa: F401 — импорт ради проверки установки
            from vosk import KaldiRecognizer
        except ImportError as exc:
            raise RuntimeError(_vosk_not_installed_message()) from exc

        try:
            audio = wave.open(str(audio_path), "rb")
        except (wave.Error, OSError) as exc:
            raise RuntimeError(f"Не удалось открыть wav-файл {audio_path}: {exc}") from exc

        if audio.getsampwidth() != 2:
            audio.close()
            raise RuntimeError(
                "Vosk ожидает WAV PCM16. Извлеките звук с -c:a pcm_s16le."
            )

        sample_rate = audio.getframerate()
        if sample_rate <= 0:
            audio.close()
            raise RuntimeError("Некорректная частота дискретизации wav-файла")

        recognizer = KaldiRecognizer(self._model, sample_rate)

        text_parts: list[str] = []
        confidences: list[float] = []
        started = time.monotonic()

        while True:
            data = audio.readframes(_READ_FRAMES)
            if not data:
                break
            if recognizer.AcceptWaveform(data):
                result = json.loads(recognizer.Result())
                part = result.get("text", "").strip()
                if part:
                    text_parts.append(part)
                confidence = result.get("confidence")
                if isinstance(confidence, (int, float)):
                    confidences.append(float(confidence))

        final = json.loads(recognizer.FinalResult())
        final_text = final.get("text", "").strip()
        if final_text:
            text_parts.append(final_text)
        final_confidence = final.get("confidence")
        if isinstance(final_confidence, (int, float)):
            confidences.append(float(final_confidence))
        audio.close()

        full_text = " ".join(text_parts).strip()
        confidence = (
            sum(confidences) / len(confidences) if confidences else None
        )
        elapsed_ms = int((time.monotonic() - started) * 1000)

        return TranscriptResult(
            text=full_text,
            engine=self.engine_name,
            confidence=confidence,
            duration_ms=elapsed_ms,
            extra={"segments": len(text_parts), "sample_rate": sample_rate},
        )


def _vosk_not_installed_message() -> str:
    return (
        "Пакет 'vosk' не установлен. Установите его: "
        "uv sync --extra stt-vosk (или pip install vosk). "
        "Примечание: vosk работает только на Python 3.12/3.13 — "
        "для Python 3.14 воспользуйтесь Faster-Whisper."
    )
