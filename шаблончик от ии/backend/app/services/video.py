"""Сервис видео: загрузка, постановка в очередь и удаление файлов.

Сжатие, извлечение звука, транскрипция и анализ теперь выполняются
асинхронно воркером очереди (app.services.processor), поэтому upload
сохраняет файл, определяет длительность через ffprobe, создаёт запись
и ставит задание в очередь — и сразу возвращает ответ клиенту.
"""

import logging
import uuid
from pathlib import Path

from fastapi import UploadFile

from app.config import settings
from app.models import Video
from app.models.processing_job import JOB_PENDING, JOB_PROCESSING
from app.models.video import VIDEO_CANCELED, VIDEO_CANCELED_MESSAGE, VIDEO_PENDING
from app.repositories.processing_job import ProcessingJobRepository
from app.repositories.video import VideoRepository
from app.schemas.video import VideoCreate
from app.services import ffmpeg

logger = logging.getLogger(__name__)

#: «Обычные» видеоформаты, которые принимаем на загрузку.
ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov", ".avi", ".mkv", ".m4v", ".ogv"}


class VideoService:
    """Операции с видеофайлами. Ничего не знает про HTTP."""

    def __init__(self, repo: VideoRepository):
        self.repo = repo

    def _validate_extension(self, filename: str) -> str:
        ext = Path(filename).suffix.lower()
        if ext not in ALLOWED_VIDEO_EXTENSIONS:
            raise ValueError(
                f"Неподдерживаемый формат {ext or '(без расширения)'}. "
                f"Разрешены: {', '.join(sorted(ALLOWED_VIDEO_EXTENSIONS))}"
            )
        return ext

    def upload(
        self, file: UploadFile, data: VideoCreate, user_id: int | None = None
    ) -> Video:
        """Валидирует, сохраняет файл и ставит видео в очередь обработки."""
        ext = self._validate_extension(file.filename or "")

        upload_dir = Path(settings.upload_dir)
        upload_dir.mkdir(parents=True, exist_ok=True)

        # 1. Сохраняем файл под уникальным именем (сжатие произойдёт в очереди).
        stored_name = f"{uuid.uuid4().hex}{ext}"
        final_path = upload_dir / stored_name
        size = 0
        with final_path.open("wb") as buffer:
            while chunk := file.file.read(1024 * 1024):  # по 1 МБ
                size += len(chunk)
                buffer.write(chunk)

        # 2. Быстро узнаём длительность (ffprobe) — для оценки времени ожидания.
        duration = ffmpeg.get_duration(final_path)

        # 3. Создаём запись со статусом pending и ставим в очередь.
        video = self.repo.create(
            title=data.title,
            description=data.description,
            filename=file.filename or stored_name,
            stored_name=stored_name,
            content_type=file.content_type or "application/octet-stream",
            size=size,
            user_id=user_id,
            status=VIDEO_PENDING,
            duration_seconds=duration,
        )
        ProcessingJobRepository(self.repo.db).create(video.id)
        logger.info(
            "Видео %d поставлено в очередь (%.1f сек, %d байт)",
            video.id, duration or 0.0, size,
        )
        return video

    def cancel_processing(self, video: Video) -> Video:
        """Отменяет фоновую обработку видео (все шаги воркера).

        Задание очереди и видео переводятся в терминальный статус canceled:
        воркер прекращает оставшиеся шаги, а если в этот момент работает
        ffmpeg — завершает его принудительно. Файлы с диска НЕ удаляются:
        их можно убрать позже кнопкой «Удалить».
        """
        job_repo = ProcessingJobRepository(self.repo.db)
        job = job_repo.get_by_video_id(video.id)
        if job is not None and job.status in (JOB_PENDING, JOB_PROCESSING):
            job_repo.mark_canceled(job, VIDEO_CANCELED_MESSAGE)

        video.status = VIDEO_CANCELED
        video.step = None
        video.error_message = VIDEO_CANCELED_MESSAGE
        return self.repo.save(video)

    def delete(self, video: Video) -> None:
        """Удаляет запись из БД, задание очереди и все файлы с диска."""
        # Файл сжатого/исходного видео.
        file_path = Path(settings.upload_dir) / video.stored_name
        file_path.unlink(missing_ok=True)

        # Извлечённый звук, если успел появиться.
        if video.audio_stored_name:
            audio_path = Path(settings.audio_dir) / video.audio_stored_name
            audio_path.unlink(missing_ok=True)

        # Задание в очереди удалится каскадом (FK ondelete=CASCADE).
        self.repo.delete(video)
