"""Репозиторий очереди обработки (таблица processing_jobs).

Очередь хранится в БД, поэтому переживает рестарты приложения. Воркер
забирает задания при помощи `FOR UPDATE SKIP LOCKED` — так несколько
воркеров (например, при нескольких uvicorn-процессах) не схватят одно
и то же задание одновременно.
"""

from datetime import datetime, timezone

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import ProcessingJob, Video
from app.models.processing_job import (
    JOB_CANCELED,
    JOB_DONE,
    JOB_FAILED,
    JOB_PENDING,
    JOB_PROCESSING,
)


class ProcessingJobRepository:
    """Инкапсулирует SQL-запросы к таблице processing_jobs."""

    def __init__(self, db: Session):
        self.db = db

    # --- Создание / чтение -------------------------------------------------

    def create(self, video_id: int) -> ProcessingJob:
        """Ставит видео в очередь. Вызывается сразу после загрузки файла."""
        job = ProcessingJob(video_id=video_id, status=JOB_PENDING, attempts=0)
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job

    def get_by_id(self, job_id: int) -> ProcessingJob | None:
        return self.db.get(ProcessingJob, job_id)

    def get_by_video_id(self, video_id: int) -> ProcessingJob | None:
        stmt = select(ProcessingJob).where(ProcessingJob.video_id == video_id)
        return self.db.scalar(stmt)

    # --- Захват заданий воркером -------------------------------------------

    def claim_next(self) -> ProcessingJob | None:
        """Забирает следующее pending-задание «на обработку».

        Использует SELECT ... FOR UPDATE SKIP LOCKED: если задание уже
        захвачено другим воркером/процессом, этот запрос просто пропустит его.
        """
        stmt = (
            select(ProcessingJob)
            .where(ProcessingJob.status == JOB_PENDING)
            .order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc())
            .limit(1)
            .with_for_update(skip_locked=True)
        )
        job = self.db.execute(stmt).scalar_one_or_none()
        if job is None:
            return None

        job.status = JOB_PROCESSING
        job.started_at = datetime.now(timezone.utc)
        job.attempts += 1
        self.db.commit()
        self.db.refresh(job)
        return job

    # --- Обновление состояния ----------------------------------------------

    def mark_step(self, job: ProcessingJob, step: str | None) -> None:
        """Обновляет текущий шаг и фиксирует (чтобы фронт видел прогресс)."""
        job.step = step
        self.db.commit()

    def mark_done(self, job: ProcessingJob) -> None:
        """Закрывает задание как успешно обработанное."""
        job.status = JOB_DONE
        job.step = None
        job.error_message = None
        job.finished_at = datetime.now(timezone.utc)
        self.db.commit()

    def mark_failed(self, job: ProcessingJob, message: str) -> None:
        """Помечает задание как failed с текстом ошибки."""
        job.status = JOB_FAILED
        job.error_message = message[:4000]  # защита от слишком длинных сообщений
        job.finished_at = datetime.now(timezone.utc)
        self.db.commit()

    def mark_canceled(self, job: ProcessingJob, message: str) -> None:
        """Помечает задание как отменённое пользователем.

        Терминальное состояние: воркер не возьмёт задание обратно
        (claim_next выбирает только pending), шаг сбрасывается, чтобы
        возобновление не началось с середины конвейера.
        """
        job.status = JOB_CANCELED
        job.step = None
        job.error_message = message[:4000]
        job.finished_at = datetime.now(timezone.utc)
        self.db.commit()

    def requeue(self, job: ProcessingJob) -> None:
        """Возвращает упавшее задание в очередь (для повторной попытки).

        Шаг (job.step) сохраняется: повторная попытка возобновляется с места
        падения, а не начинает конвейер с нуля.
        """
        job.status = JOB_PENDING
        job.error_message = None
        job.started_at = None
        self.db.commit()

    def delete(self, job: ProcessingJob) -> None:
        """Удаляет задание (при удалении видео)."""
        self.db.delete(job)
        self.db.commit()

    # --- Вспомогательное для оценки времени ожидания -----------------------

    def position(self, job: ProcessingJob) -> int:
        """Позиция задания в очереди: сколько заданий стоит впереди него."""
        if job.status not in (JOB_PENDING, JOB_PROCESSING):
            return 0
        stmt = select(func.count(ProcessingJob.id)).where(
            ProcessingJob.status.in_([JOB_PENDING, JOB_PROCESSING]),
            ProcessingJob.video_id != job.video_id,
            ProcessingJob.created_at <= job.created_at,
        )
        return int(self.db.scalar(stmt) or 0)

    def active_snapshot(self) -> list[tuple[int, str, float | None]]:
        """Снимок очереди: (video_id, status, duration) в порядке создания.

        Нужен роутеру, чтобы вычислить позицию видео в очереди и примерно
        оценить время ожидания до завершения обработки.
        """
        stmt = (
            select(ProcessingJob.video_id, ProcessingJob.status, Video.duration_seconds)
            .join(Video, Video.id == ProcessingJob.video_id)
            .where(ProcessingJob.status.in_([JOB_PENDING, JOB_PROCESSING]))
            .order_by(ProcessingJob.created_at.asc(), ProcessingJob.id.asc())
        )
        rows = self.db.execute(stmt).all()
        return [(int(video_id), status, duration) for video_id, status, duration in rows]
