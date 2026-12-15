import logging
import math
import os
import shutil
import uuid

from fastapi import APIRouter, HTTPException, Request
from fastapi.concurrency import run_in_threadpool
from sqlalchemy import delete, func, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.orm import Session
from starlette.requests import ClientDisconnect

from fastapi_trainer.config import settings
from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import CurrentUser, UniversityUser
from fastapi_trainer.media import ProbeError, probe
from fastapi_trainer.models import Upload, UploadChunk, User, Video
from fastapi_trainer.schemas.upload import (
    UploadComplete,
    UploadCompleted,
    UploadCreate,
    UploadInfo,
)
from fastapi_trainer.storage import (
    create_sparse_file,
    original_path,
    upload_path,
    write_at,
)
from fastapi_trainer.video_tasks import start_pipeline

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/uploads", tags=["uploads"])


def discard_upload(session: Session, upload: Upload) -> None:
    upload_path(upload.id).unlink(missing_ok=True)
    session.delete(upload)
    session.commit()


def get_own_upload(session: Session, upload_id: uuid.UUID, user: User) -> Upload:
    upload = session.get(Upload, upload_id)
    if upload is None or upload.owner_id != user.id:
        raise HTTPException(404, "Загрузка не найдена")
    return upload


def to_info(session: Session, upload: Upload) -> UploadInfo:
    received = session.scalars(
        select(UploadChunk.index)
        .where(UploadChunk.upload_id == upload.id)
        .order_by(UploadChunk.index)
    ).all()
    return UploadInfo(
        upload_id=upload.id,
        chunk_size=upload.chunk_size,
        total_chunks=upload.total_chunks,
        received=list(received),
    )


@router.post("", status_code=201)
def create_upload(
    body: UploadCreate, user: UniversityUser, session: SessionDep  # загружать лекции — только с почтой вуза
) -> UploadInfo:
    if body.size > settings.max_upload_bytes:
        raise HTTPException(
            413, f"Файл больше {settings.max_upload_bytes // 1024**3} ГБ"
        )
    if shutil.disk_usage(settings.media_dir).free < body.size + 1024**3:
        raise HTTPException(507, "На сервере не хватает места, попробуйте позже")

    upload = Upload(
        owner_id=user.id,
        filename=body.filename,
        content_type=body.content_type,
        size=body.size,
        chunk_size=settings.chunk_size,
        total_chunks=math.ceil(body.size / settings.chunk_size),
    )
    session.add(upload)
    session.flush()  # тут база выдаёт строку, и upload.id уже известен
    create_sparse_file(upload_path(upload.id), body.size)
    session.commit()
    return to_info(session, upload)


@router.get("/{upload_id}")
def get_upload(
    upload_id: uuid.UUID, user: CurrentUser, session: SessionDep
) -> UploadInfo:
    return to_info(session, get_own_upload(session, upload_id, user))


@router.post("/{upload_id}/complete", status_code=201)
def complete_upload(
    upload_id: uuid.UUID,
    body: UploadComplete,
    user: UniversityUser,
    session: SessionDep,
) -> UploadCompleted:
    upload = get_own_upload(session, upload_id, user)

    if upload.video_id is not None:
        return UploadCompleted(video_id=upload.video_id)
    received = session.scalar(
        select(func.count())
        .select_from(UploadChunk)
        .where(UploadChunk.upload_id == upload.id)
    )
    if received != upload.total_chunks:
        raise HTTPException(409, f"Получено {received} из {upload.total_chunks} кусков")
    part = upload_path(upload.id)
    try:
        info = probe(part)
    except ProbeError as e:
        discard_upload(session, upload)
        raise HTTPException(422, str(e))

    if info.duration > settings.max_duration_sec:
        discard_upload(session, upload)
        raise HTTPException(422, f"Видео длиннее {settings.max_duration_sec // 3600} ч")
    video = Video(
        owner_id=user.id,
        title=body.title,
        original_filename=upload.filename,
        size=upload.size,
        duration_sec=info.duration,
        width=info.width,
        height=info.height,
        video_codec=info.video_codec,
        has_audio=info.has_audio,
    )
    session.add(video)
    session.flush()
    dest = original_path(video.id)
    dest.parent.mkdir(parents=True, exist_ok=True)
    os.replace(part, dest)
    upload.video_id = video.id
    session.execute(delete(UploadChunk).where(UploadChunk.upload_id == upload.id))
    session.commit()
    try:
        start_pipeline(video.id)
    except Exception:
        logger.exception("Не удалось поставить видео %s в очередь", video.id)
    return UploadCompleted(video_id=video.id)


@router.put("/{upload_id}/chunks/{index}", status_code=204)
async def put_chunk(
    upload_id: uuid.UUID,
    index: int,
    request: Request,
    user: CurrentUser,
    session: SessionDep,
) -> None:
    upload = get_own_upload(session, upload_id, user)
    if not 0 <= index < upload.total_chunks:
        raise HTTPException(404, "Нет такого куска")

    expected = min(upload.chunk_size, upload.size - index * upload.chunk_size)
    declared = request.headers.get("content-length")
    if declared is not None and int(declared) != expected:
        raise HTTPException(409, f"Кусок {index} должен быть {expected} байт")

    try:
        data = await request.body()
    except ClientDisconnect:
        raise HTTPException(499, "Клиент оборвал загрузку")
    if len(data) != expected:
        raise HTTPException(409, f"Кусок {index} должен быть {expected} байт")

    await run_in_threadpool(
        write_at, upload_path(upload.id), index * upload.chunk_size, data
    )

    session.execute(
        insert(UploadChunk)
        .values(upload_id=upload.id, index=index)
        .on_conflict_do_nothing()
    )
    session.commit()
