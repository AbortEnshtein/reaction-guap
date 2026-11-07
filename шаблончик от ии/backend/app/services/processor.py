"""Сервис обработки видео: этапы, которые выполняет воркер очереди.

Порядок этапов (совпадает с PROCESSING_STEPS в модели ProcessingJob):

1. compress        — сжатие видео в MP4 (AV1 + AAC);
2. extract_audio   — отделение звука от видео + шумоподавление (ffmpeg);
3. transcribe      — распознавание речи в текст (Vosk / Faster-Whisper);
4. analyze         — GigaChat: предметная область + теги.

Каждый этап обновляет и задание (processing_jobs), и агрегированный статус
видео (videos.step/status), чтобы фронтенд мог показывать прогресс.
"""

from __future__ import annotations

import logging
import uuid
from datetime import datetime, timezone
from pathlib import Path

from app.config import settings
from app.database import SessionLocal
from app.models import Video
from app.models.processing_job import JOB_CANCELED, PROCESSING_STEPS
from app.models.video import (
    VIDEO_CANCELED,
    VIDEO_CANCELED_MESSAGE,
    VIDEO_DONE,
    VIDEO_PROCESSING,
)
from app.repositories.processing_job import ProcessingJobRepository
from app.repositories.video import VideoRepository
from app.services import ffmpeg
from app.services.gigachat import GigaChatClient, GigaChatError, UNDEFINED_SUBJECT
from app.services.transcribers import TranscriptResult, get_transcriber

logger = logging.getLogger(__name__)

#: Ошибки, которые не имеет смысла повторять (не хватает пакета, ключа и т.п.).
_NON_RETRYABLE_MARKERS = (
    "не установлен",
    "требует Python",
    "Не удалось загрузить модель",
    "Не удалось подготовить модель",
    "GIGACHAT_API_KEY",
)


def is_retryable_error(message: str) -> bool:
    """True, если ошибку стоит попробовать ещё раз (пока не кончились попытки)."""
    return not any(marker in message for marker in _NON_RETRYABLE_MARKERS)


class ProcessingService:
    """Выполняет цепочку обработки одного видео по id задания."""

    def process(self, job_id: int) -> None:
        """Прогоняет все этапы. При ошибке шага исключение уходит в воркер.

        ВАЖНО: на каждом этапе видео перечитывается из БД — предыдущие этапы
        могли переименовать файл (сжатие меняет stored_name) или записать новые
        поля (audio_stored_name, transcription), и устаревший объект привёл бы
        к «файл не найден» на следующих шагах.

        Если у задания заполнен step, обработка начинается с него: так можно
        «дожать» упавший конвейер, не пережимая видео и не извлекая звук заново.
        """
        with SessionLocal() as db:
            job = ProcessingJobRepository(db).get_by_id(job_id)
            start_index = (
                PROCESSING_STEPS.index(job.step)
                if job is not None and job.step in PROCESSING_STEPS
                else 0
            )

        # Проверка отмены: задание могло быть отменено в любой момент
        # (статус canceled выставляет эндпоинт POST /videos/{id}/cancel).
        cancel_check = lambda: self._is_canceled(job_id)

        for step in PROCESSING_STEPS[start_index:]:
            if cancel_check():
                self._mark_canceled(job_id)
                return
            video = self._load_video(job_id)
            if video is None:
                return
            self._start_step(job_id, step)
            if step == "compressing":
                self._compress(video, cancel_check)
            elif step == "extracting_audio":
                self._extract_audio(video, cancel_check)
            elif step == "transcribing":
                self._transcribe(video)
            elif step == "analyzing":
                self._analyze(video)
        # Финальная проверка: отмена могла прийти во время последнего шага —
        # в этом случае задание не должно закрыться как успешно выполненное.
        if cancel_check():
            self._mark_canceled(job_id)
            return
        self._finish(job_id)

    # --- Загрузка и обновление статусов -------------------------------------

    @staticmethod
    def _load_video(job_id: int) -> Video | None:
        with SessionLocal() as db:
            job = ProcessingJobRepository(db).get_by_id(job_id)
            if job is None:
                return None
            return VideoRepository(db).get_by_id(job.video_id)

    @staticmethod
    def _start_step(job_id: int, step: str) -> None:
        with SessionLocal() as db:
            job = ProcessingJobRepository(db).get_by_id(job_id)
            if job is None:
                return
            video = VideoRepository(db).get_by_id(job.video_id)
            if video is not None:
                video.status = VIDEO_PROCESSING
                video.step = step
            job.step = step
            db.commit()

    @staticmethod
    def _finish(job_id: int) -> None:
        with SessionLocal() as db:
            repo = ProcessingJobRepository(db)
            job = repo.get_by_id(job_id)
            if job is None:
                return
            video = VideoRepository(db).get_by_id(job.video_id)
            if video is not None:
                video.status = VIDEO_DONE
                video.step = None
                video.error_message = None
                video.processed_at = datetime.now(timezone.utc)
            repo.mark_done(job)

    # --- Этап 1: сжатие -------------------------------------------------------

    def _compress(self, video: Video, cancel_check) -> None:
        upload_dir = Path(settings.upload_dir)
        source = upload_dir / video.stored_name
        if not source.exists():
            logger.warning("Файл видео %s не найден — пропускаем сжатие", source)
            return

        # Сжимаем во временный файл, потом атомарно заменяем оригинал.
        tmp_path = upload_dir / f"{uuid.uuid4().hex}.mp4"
        if not ffmpeg.compress(source, tmp_path, cancel_check=cancel_check):
            if cancel_check():
                logger.info("Сжатие видео %s отменено пользователем", video.id)
            else:
                logger.warning("Сжатие не удалось — оставляем оригинал %s", source)
            return

        source.unlink(missing_ok=True)
        new_name = tmp_path.name
        with SessionLocal() as db:
            fresh = VideoRepository(db).get_by_id(video.id)
            if fresh is not None:
                fresh.stored_name = new_name
                fresh.content_type = "video/mp4"
                fresh.size = tmp_path.stat().st_size
                db.commit()
        logger.info("Видео %s сжато -> %s (%d байт)", video.id, new_name, tmp_path.stat().st_size)

    # --- Этап 2: звук + шумоподавление -----------------------------------------

    def _extract_audio(self, video: Video, cancel_check) -> None:
        upload_dir = Path(settings.upload_dir)
        audio_dir = Path(settings.audio_dir)
        audio_dir.mkdir(parents=True, exist_ok=True)

        video_path = upload_dir / video.stored_name
        if not video_path.exists():
            # Файл обязан быть: если его нет, это реальная проблема, а не
            # «тихий пропуск» — иначе задание молча закроется без результата.
            raise RuntimeError(f"Файл видео {video_path} не найден")

        audio_name = f"{uuid.uuid4().hex}.wav"
        audio_path = audio_dir / audio_name
        if not ffmpeg.extract_denoised_audio(video_path, audio_path, cancel_check=cancel_check):
            if cancel_check():
                logger.info("Извлечение звука для %s отменено пользователем", video.id)
            else:
                logger.warning("Извлечение звука не удалось для %s", video_path)
            return

        with SessionLocal() as db:
            fresh = VideoRepository(db).get_by_id(video.id)
            if fresh is not None:
                fresh.audio_stored_name = audio_name
                db.commit()
        logger.info("Звук для %s извлечён и очищен -> %s", video.id, audio_name)

    # --- Отмена обработки -----------------------------------------------------

    @staticmethod
    def _is_canceled(job_id: int) -> bool:
        """True, если задание кто-то отменил (статус canceled в БД).

        Статус хранится в БД, поэтому отмена работает и в нескольких
        uvicorn-процессах (в отличие от in-memory флагов).
        """
        with SessionLocal() as db:
            job = ProcessingJobRepository(db).get_by_id(job_id)
            return job is not None and job.status == JOB_CANCELED

    @staticmethod
    def _mark_canceled(job_id: int) -> None:
        """Синхронизирует видео с отменённым заданием.

        Обычно статус отмены уже выставил эндпоинт; здесь повторно
        фиксируем его на случай гонки, чтобы фронтенд точно увидел «отменено».
        Файлы на диске не трогаем.
        """
        with SessionLocal() as db:
            job = ProcessingJobRepository(db).get_by_id(job_id)
            if job is None:
                return
            video = VideoRepository(db).get_by_id(job.video_id)
            if video is None:
                return
            video.status = VIDEO_CANCELED
            video.step = None
            video.error_message = VIDEO_CANCELED_MESSAGE
            db.commit()

    # --- Этап 3: транскрибация --------------------------------------------------

    def _transcribe(self, video: Video) -> None:
        if not video.audio_stored_name:
            raise RuntimeError(f"Нет звуковой дорожки для видео {video.id}")

        audio_path = Path(settings.audio_dir) / video.audio_stored_name
        if not audio_path.exists():
            raise RuntimeError(f"Аудиофайл {audio_path} не найден")

        primary = self._run_one(video, get_transcriber(settings.stt_engine), audio_path)

        stt_results: dict = {}
        comparison: dict | None = None
        if settings.stt_compare_both:
            # Прогоняем второй движок для сравнения.
            other_engine = (
                "faster_whisper" if settings.stt_engine == "vosk" else "vosk"
            )
            secondary = self._run_one(video, get_transcriber(other_engine), audio_path)
            comparison = {
                primary.engine: self._serialize_result(primary),
                secondary.engine: self._serialize_result(secondary),
            }

        with SessionLocal() as db:
            fresh = VideoRepository(db).get_by_id(video.id)
            if fresh is not None:
                fresh.transcription = primary.text or None
                fresh.transcription_engine = primary.engine
                fresh.transcription_confidence = primary.confidence
                fresh.stt_metrics = primary.extra or None
                fresh.stt_results = comparison
                db.commit()
        logger.info(
            "Транскрипция %s (%s): %d символов, уверенность=%s, заняло %d мс",
            video.id, primary.engine, len(primary.text), primary.confidence,
            primary.duration_ms,
        )

    @staticmethod
    def _run_one(
        video: Video, transcriber, audio_path: Path
    ) -> TranscriptResult:
        try:
            return transcriber.transcribe(audio_path)
        except RuntimeError as exc:
            logger.error("Ошибка транскрибации для %s: %s", video.id, exc)
            raise RuntimeError(f"Транскрибация ({transcriber.engine_name}) не удалась: {exc}") from exc

    @staticmethod
    def _serialize_result(result: TranscriptResult) -> dict:
        return {
            "text": result.text,
            "confidence": result.confidence,
            "duration_ms": result.duration_ms,
            **{k: v for k, v in result.extra.items()},
        }

    # --- Этап 4: анализ GigaChat --------------------------------------------------

    def _analyze(self, video: Video) -> None:
        transcript = video.transcription or ""
        if not transcript.strip():
            # В видео нет распознанной речи (тишина/музыка): это не ошибка —
            # просто фиксируем «неопределено», как и просит промт GigaChat.
            logger.warning("Пустая транскрипция для %s — область неопределена", video.id)
            with SessionLocal() as db:
                fresh = VideoRepository(db).get_by_id(video.id)
                if fresh is not None:
                    fresh.subject_area = UNDEFINED_SUBJECT
                    fresh.tags = [UNDEFINED_SUBJECT]
                    db.commit()
            return

        if not settings.gigachat_credentials_configured:
            raise GigaChatError(
                "Не задан API-ключ GigaChat (GIGACHAT_API_KEY). "
                "Вставьте его в .env — см. .env.example."
            )

        result = GigaChatClient().analyze_transcript(transcript)
        subject_area = result.subject_area or UNDEFINED_SUBJECT
        with SessionLocal() as db:
            fresh = VideoRepository(db).get_by_id(video.id)
            if fresh is not None:
                fresh.subject_area = subject_area
                fresh.tags = result.tags
                db.commit()
        logger.info(
            "Анализ %s: область=%s, теги=%s", video.id, subject_area, result.tags
        )
