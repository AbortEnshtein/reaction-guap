import shutil

from fastapi import APIRouter, HTTPException
from sqlalchemy import delete

from fastapi_trainer.config import settings
from fastapi_trainer.db import SessionDep
from fastapi_trainer.deps import AdminUser
from fastapi_trainer.models import Upload, Video

router = APIRouter(prefix="/admin", tags=["admin"])


@router.delete("/videos")
def wipe_videos(user: AdminUser, session: SessionDep) -> dict[str, int]:
    if not settings.allow_wipe:
        raise HTTPException(403, "Очистка выключена (ALLOW_WIPE=false)")

    uploads = session.execute(delete(Upload)).rowcount
    videos = session.execute(delete(Video)).rowcount
    session.commit()

    for sub in ("videos", "uploads"):
        shutil.rmtree(settings.media_dir / sub, ignore_errors=True)
    return {"videos": videos, "uploads": uploads}