"""Воркер очереди обработки видео.

Запускается вместе с приложением (lifespan в main.py) в виде фоновой нити:
циклически забирает очередное pending-задание, прогоняет этапы обработки и,
при ошибке, либо возвращает задание в очередь (до queue_max_attempts),
либо помечает failed с понятным сообщением.

Очередь хранится в БД, поэтому «потерянные» задания (статус processing при
рестарте процесса) возвращаются в очередь при старте воркера.
"""

from __future__ import annotations

import logging
import threading

from sqlalchemy import select

from app.config import settings
from app.database import SessionLocal
from app.models.processing_job import JOB_PROCESSING, ProcessingJob
from app.models.video import VIDEO_FAILED, VIDEO_PENDING
from app.repositories.processing_job import ProcessingJobRepository
from app.repositories.video import VideoRepository
from app.services.processor import ProcessingService, is_retryable_error

logger = logging.getLogger(__name__)


class QueueWorker(threading.Thread):
    """Фоновая нить, обрабатывающая задания из очереди обработки."""

    def __init__(
        self,
        poll_interval: float | None = None,
        max_attempts: int | None = None,
    ) -> None:
        super().__init__(name="video-processing-worker", daemon=True)
        self.poll_interval = poll_interval or settings.queue_poll_interval_seconds
        self.max_attempts = max_attempts or settings.queue_max_attempts
        self._stop_event = threading.Event()
        self.processor = ProcessingService()

    def stop(self) -> None:
        """Просит воркер завершиться после текущего задания."""
        self._stop_event.set()

    # --- Публичный контур ---------------------------------------------------

    def run(self) -> None:
        logger.info("Воркер очереди запущен (опрос каждые %.1f с)", self.poll_interval)
        self._recover_stale_jobs()
        while not self._stop_event.is_set():
            try:
                processed = self._process_one()
            except Exception:  # noqa: BLE001 — воркер не должен умирать
                logger.exception("Необработанная ошибка в цикле воркера")
                processed = True  # не спим, пробуем дальше

            if not processed:
                self._stop_event.wait(self.poll_interval)
        logger.info("Воркер очереди остановлен")

    # --- Внутренности ---------------------------------------------------------

    def _recover_stale_jobs(self) -> None:
        """Возвращает зависшие processing-задания (после рестарта) в очередь."""
        with SessionLocal() as db:
            repo = ProcessingJobRepository(db)
            stale = list(
                db.scalars(
                    select(ProcessingJob).where(
                        ProcessingJob.status == JOB_PROCESSING
                    )
                )
            )
            for job in stale:
                if job.attempts >= self.max_attempts:
                    repo.mark_failed(
                        job, "Обработка была прервана перезапуском сервиса"
                    )
                else:
                    repo.requeue(job)
            if stale:
                logger.info(
                    "Восстановлено зависших заданий: %d (после рестарта)", len(stale)
                )

    def _process_one(self) -> bool:
        """Забирает одно задание и обрабатывает его. True, если задание было."""
        with SessionLocal() as db:
            job_repo = ProcessingJobRepository(db)
            job = job_repo.claim_next()
            if job is None:
                return False
            job_id, video_id = job.id, job.video_id

        try:
            self.processor.process(job_id)
        except Exception as exc:  # noqa: BLE001 — обрабатываем все ошибки этапов
            message = str(exc)
            logger.error("Обработка задания %d (видео %d) упала: %s", job_id, video_id, message)

            with SessionLocal() as db:
                repo = ProcessingJobRepository(db)
                fresh = repo.get_by_id(job_id)
                if fresh is None:
                    return True
                video = VideoRepository(db).get_by_id(fresh.video_id)
                if fresh.attempts >= self.max_attempts or not is_retryable_error(message):
                    repo.mark_failed(fresh, message)
                    if video is not None:
                        video.status = VIDEO_FAILED
                        video.step = None
                        video.error_message = message[:4000]
                        db.commit()
                    logger.error(
                        "Задание %d исчерпало попытки (%d) — статус failed",
                        job_id, fresh.attempts,
                    )
                else:
                    repo.requeue(fresh)
                    if video is not None:
                        video.status = VIDEO_PENDING
                        video.step = None
                        video.error_message = None
                        db.commit()
        return True
