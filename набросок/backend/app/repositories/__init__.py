"""Репозитории — слой работы с базой данных."""

from app.repositories.user import UserRepository
from app.repositories.video import VideoRepository

__all__ = ["UserRepository", "VideoRepository"]
