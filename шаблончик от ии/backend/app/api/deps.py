"""Зависимости FastAPI: сессия БД, репозиторий, текущий пользователь."""

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.orm import Session

from app.core.security import decode_access_token
from app.database import get_db
from app.models import User
from app.repositories.processing_job import ProcessingJobRepository
from app.repositories.user import UserRepository
from app.repositories.video import VideoRepository

# Позволяет читать заголовок "Authorization: Bearer <token>"
bearer_scheme = HTTPBearer(auto_error=False)


def get_user_repo(db: Session = Depends(get_db)) -> UserRepository:
    """Собираем репозиторий из сессии БД — одна точка создания."""
    return UserRepository(db)


def get_video_repo(db: Session = Depends(get_db)) -> VideoRepository:
    """Собираем репозиторий видео из сессии БД — одна точка создания."""
    return VideoRepository(db)


def get_processing_job_repo(db: Session = Depends(get_db)) -> ProcessingJobRepository:
    """Репозиторий очереди обработки (processing_jobs)."""
    return ProcessingJobRepository(db)


def get_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    repo: UserRepository = Depends(get_user_repo),
) -> User:
    """Возвращает пользователя по JWT. Кидает 401, если токена нет или он битый."""
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Не предоставлен токен авторизации",
        )

    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Токен невалиден или истёк",
        )

    user = repo.get_by_id(user_id)
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Пользователь не найден",
        )

    return user


def get_optional_current_user(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    repo: UserRepository = Depends(get_user_repo),
) -> User | None:
    """Возвращает пользователя по JWT, если токен передан. Иначе — None.

    Нужен для эндпоинтов, которые работают и без авторизации
    (например, загрузка видео), но при наличии токена привязывают автора.
    """
    if credentials is None:
        return None

    user_id = decode_access_token(credentials.credentials)
    if user_id is None:
        return None

    return repo.get_by_id(user_id)
