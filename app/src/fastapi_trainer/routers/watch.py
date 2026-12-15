import mimetypes
import uuid

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from fastapi_trainer.db import SessionDep
from fastapi_trainer.models import User, Video
from fastapi_trainer.models.video import VideoStatus
from fastapi_trainer.schemas.watch import PublicVideo
from fastapi_trainer.storage import original_path

router = APIRouter(prefix="/watch", tags=["watch"])


def load_approved(session: Session, video_id: uuid.UUID) -> tuple[Video, str]:
    row = session.execute(
        select(Video, User.name)
        .join(User, User.id == Video.owner_id)
        .where(Video.id == video_id, Video.status == VideoStatus.approved)
    ).first()
    if row is None:
        raise HTTPException(404, "Видео не найдено")
    return row[0], row[1]


@router.get("/{video_id}")
def watch(video_id: uuid.UUID, session: SessionDep) -> PublicVideo:
    video, author = load_approved(session, video_id)
    return PublicVideo.of(video, author)


@router.get("/{video_id}/file")
def watch_file(video_id: uuid.UUID, session: SessionDep) -> FileResponse:
    video, _ = load_approved(session, video_id)
    path = original_path(video.id)
    if not path.is_file():
        raise HTTPException(404, "Файл видео не найден")
    media_type = mimetypes.guess_type(video.original_filename)[0] or "video/mp4"
    return FileResponse(path, media_type=media_type)