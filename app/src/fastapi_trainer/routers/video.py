import uuid

from fastapi import APIRouter, HTTPException
from sqlalchemy import update

from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import CurrentUser
from fastapi_trainer.models import UserRole, Video
from fastapi_trainer.models.video import VideoStatus
from fastapi_trainer.schemas.video import VideoOut
from fastapi_trainer.video_tasks import ACTIVE, drop_all_files

router = APIRouter(prefix="/videos", tags=["videos"])

@router.post("/{video_id}/cancel", status_code=204)
def cancel_video(video_id: uuid.UUID, user: CurrentUser, session: SessionDep) -> None:
    result = session.execute(
        update(Video)
        .where(
            Video.id == video_id,
            Video.owner_id == user.id,
            Video.status.in_(ACTIVE),
        )
        .values(status=VideoStatus.canceled, step=None, progress=None)
    )
    session.commit()

    if result.rowcount == 0:
        video = session.get(Video, video_id)
        if video is None or video.owner_id != user.id:
            raise HTTPException(404, "Видео не найдено")
        raise HTTPException(409, "Проверка уже завершена — отменить нельзя")

    drop_all_files(video_id)

@router.get("/{video_id}")
def get_video(video_id: uuid.UUID, user: CurrentUser, session: SessionDep) -> VideoOut:
    video = session.get(Video, video_id)
    if video is None or (video.owner_id != user.id and user.role == UserRole.user):
        raise HTTPException(404, "Видео не найдено")
    return video