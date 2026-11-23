"""Роутер видео: загрузка в очередь, список с прогрессом, просмотр и удаление."""

from pathlib import Path

from fastapi import (
    APIRouter,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from fastapi.responses import FileResponse

from app.api.deps import (
    get_optional_current_user,
    get_processing_job_repo,
    get_video_repo,
)
from app.config import settings
from app.models import User, Video
from app.models.processing_job import JOB_PENDING, JOB_PROCESSING
from app.repositories.processing_job import ProcessingJobRepository
from app.repositories.video import VideoRepository
from app.schemas.video import VideoCreate, VideoRead
from app.services.estimator import estimate_total_wait_seconds
from app.services.video import VideoService

router = APIRouter(prefix="/videos", tags=["videos"])

#: Снимок очереди: (video_id, status, duration) в порядке создания.
Snapshot = list[tuple[int, str, float | None]]


def _decorate(video: Video, snapshot: Snapshot) -> VideoRead:
    """Собирает VideoRead и дописывает позицию в очереди и оценку ожидания."""
    read = VideoRead.model_validate(video)
    for position, (video_id, status, _) in enumerate(snapshot):
        if video_id == video.id:
            ahead = [duration for (_, _, duration) in snapshot[:position]]
            read.queue_position = position
            read.estimated_seconds = estimate_total_wait_seconds(
                video.duration_seconds,
                ahead,
                already_processing=(status == JOB_PROCESSING),
            )
            break
    return read


@router.post("/upload", response_model=VideoRead, status_code=status.HTTP_201_CREATED)
def upload_video(
    file: UploadFile = File(
        ..., description="Видеофайл (mp4, webm, mov, avi, mkv и др.)"
    ),
    title: str = Form(..., min_length=1, max_length=255, description="Название видео"),
    description: str | None = Form(
        default=None, max_length=1000, description="Описание (необязательно)"
    ),
    repo: VideoRepository = Depends(get_video_repo),
    job_repo: ProcessingJobRepository = Depends(get_processing_job_repo),
    current_user: User | None = Depends(get_optional_current_user),
) -> VideoRead:
    """Принимает видео, ставит его в очередь обработки и сразу возвращает ответ.

    Сжатие, извлечение звука, распознавание речи и анализ GigaChat выполняются
    фоновым воркером; следить за прогрессом можно через GET /videos.
    """
    try:
        video = VideoService(repo).upload(
            file,
            VideoCreate(title=title, description=description),
            user_id=current_user.id if current_user else None,
        )
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)
        )
    # Сразу возвращаем позицию в очереди и оценку времени ожидания.
    snapshot = job_repo.active_snapshot()
    return _decorate(video, snapshot)


@router.get("", response_model=list[VideoRead])
def list_videos(
    repo: VideoRepository = Depends(get_video_repo),
    job_repo: ProcessingJobRepository = Depends(get_processing_job_repo),
) -> list[VideoRead]:
    """Возвращает список всех видео (новые сверху) с прогрессом обработки."""
    snapshot = job_repo.active_snapshot()
    return [_decorate(video, snapshot) for video in repo.list_all()]


@router.get("/{video_id}", response_model=VideoRead)
def get_video(
    video_id: int,
    repo: VideoRepository = Depends(get_video_repo),
    job_repo: ProcessingJobRepository = Depends(get_processing_job_repo),
) -> VideoRead:
    """Возвращает метаданные одного видео."""
    video = repo.get_by_id(video_id)
    if video is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Видео не найдено"
        )
    snapshot = job_repo.active_snapshot()
    return _decorate(video, snapshot)


@router.get("/{video_id}/file")
def get_video_file(
    video_id: int, repo: VideoRepository = Depends(get_video_repo)
) -> FileResponse:
    """Отдаёт сам видеофайл для просмотра/скачивания."""
    video = repo.get_by_id(video_id)
    if video is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Видео не найдено"
        )

    file_path = Path(settings.upload_dir) / video.stored_name
    if not file_path.exists():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Файл не найден на диске"
        )

    return FileResponse(
        path=file_path,
        media_type=video.content_type,
        filename=video.filename,
    )


@router.post("/{video_id}/cancel", response_model=VideoRead)
def cancel_video_processing(
    video_id: int,
    repo: VideoRepository = Depends(get_video_repo),
    job_repo: ProcessingJobRepository = Depends(get_processing_job_repo),
) -> VideoRead:
    """Отменяет фоновую обработку видео (все оставшиеся шаги воркера).

    Задание очереди и видео переводятся в статус canceled: воркер прекращает
    оставшиеся шаги, а работающий ffmpeg завершается принудительно. Видео при
    этом НЕ удаляется — файлы остаются на диске, и после отмены их можно
    убрать кнопкой «Удалить».
    """
    video = repo.get_by_id(video_id)
    if video is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Видео не найдено"
        )

    job = job_repo.get_by_video_id(video_id)
    if job is None or job.status not in (JOB_PENDING, JOB_PROCESSING):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Видео не обрабатывается в данный момент",
        )

    video = VideoService(repo).cancel_processing(video)
    snapshot = job_repo.active_snapshot()
    return _decorate(video, snapshot)


@router.delete("/{video_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_video(
    video_id: int, repo: VideoRepository = Depends(get_video_repo)
) -> None:
    """Удаляет видео: запись из БД и все файлы с диска."""
    video = repo.get_by_id(video_id)
    if video is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Видео не найдено"
        )
    VideoService(repo).delete(video)
