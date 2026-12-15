import mimetypes
import re
import uuid

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy import func, select, update

from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import ModeratorUser
from fastapi_trainer.models import Finding, User, Video
from fastapi_trainer.models.video import VideoStatus
from fastapi_trainer.schemas.moderation import FindingOut, QueueItem, ReviewIn, ReviewOut
from fastapi_trainer.schemas.video import VideoOut
from fastapi_trainer.storage import evidence_dir, original_path

router = APIRouter(prefix="/moderation", tags=["moderation"])

EVIDENCE_NAME = re.compile(r"\d+\.jpg")


@router.get("/queue")
def queue(user: ModeratorUser, session: SessionDep) -> list[QueueItem]:
    rows = session.execute(
        select(Video, User.name)
        .join(User, User.id == Video.owner_id)
        .where(Video.status == VideoStatus.needs_review)
        .order_by(Video.created_at)
    ).all()
    return [
        QueueItem(
            id=v.id,
            title=v.title,
            duration_sec=v.duration_sec,
            created_at=v.created_at,
            owner_name=name,
            reasons=(v.moderation or {}).get("reasons", []),
            topics=v.topics,
        )
        for v, name in rows
    ]


@router.get("/videos/{video_id}")
def review(video_id: uuid.UUID, user: ModeratorUser, session: SessionDep) -> ReviewOut:
    video = session.get(Video, video_id)
    if video is None:
        raise HTTPException(404, "Видео не найдено")
    findings = session.scalars(
        select(Finding).where(Finding.video_id == video.id).order_by(Finding.time_sec)
    ).all()
    reviewer = session.get(User, video.reviewed_by_id) if video.reviewed_by_id else None
    return ReviewOut(
        video=VideoOut.model_validate(video, from_attributes=True),
        owner_name=session.get(User, video.owner_id).name,
        moderation=video.moderation,
        findings=[FindingOut.model_validate(f, from_attributes=True) for f in findings],
        has_original=original_path(video.id).is_file(),
        reviewed_by=reviewer.name if reviewer else None,
        reviewed_at=video.reviewed_at,
    )


@router.get("/videos/{video_id}/evidence/{name}")
def evidence(video_id: uuid.UUID, name: str, user: ModeratorUser) -> FileResponse:
    path = evidence_dir(video_id) / name
    if not EVIDENCE_NAME.fullmatch(name) or not path.is_file():
        raise HTTPException(404, "Кадр не найден")
    return FileResponse(path, media_type="image/jpeg", headers={"Cache-Control": "private, max-age=3600"})


@router.get("/videos/{video_id}/original")
def original(video_id: uuid.UUID, user: ModeratorUser, session: SessionDep) -> FileResponse:
    video = session.get(Video, video_id)
    path = original_path(video_id)
    if video is None or not path.is_file():
        raise HTTPException(404, "Файл видео не найден")
    media_type = mimetypes.guess_type(video.original_filename)[0] or "application/octet-stream"
    return FileResponse(path, media_type=media_type)


@router.post("/videos/{video_id}/decision", status_code=204)
def decide_video(video_id: uuid.UUID, body: ReviewIn, user: ModeratorUser, session: SessionDep) -> None:
    reason = (body.reason or "").strip()
    if not body.approve and not reason:
        raise HTTPException(422, "Укажите причину отклонения")

    result = session.execute(
        update(Video)
        .where(Video.id == video_id, Video.status == VideoStatus.needs_review)
        .values(
            status=VideoStatus.approved if body.approve else VideoStatus.rejected,
            reject_reason=None if body.approve else reason,
            reviewed_by_id=user.id,
            reviewed_at=func.now(),
        )
    )
    if result.rowcount == 0:
        session.rollback()
        if session.get(Video, video_id) is None:
            raise HTTPException(404, "Видео не найдено")
        raise HTTPException(409, "Решение по видео уже принято")
    session.commit()

    if not body.approve:
        original_path(video_id).unlink(missing_ok=True)