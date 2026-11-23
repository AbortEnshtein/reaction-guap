"""Репозиторий видео: единственное место прямого обращения к БД."""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Video


class VideoRepository:
    """Инкапсулирует все SQL-запросы к таблице videos."""

    def __init__(self, db: Session):
        self.db = db

    def get_by_id(self, video_id: int) -> Video | None:
        return self.db.get(Video, video_id)

    def list_all(self) -> list[Video]:
        """Все видео, новые сверху."""
        return list(self.db.scalars(select(Video).order_by(Video.created_at.desc())))

    def create(self, **fields) -> Video:
        """Создаёт запись о видео и сразу фиксирует транзакцию."""
        video = Video(**fields)
        self.db.add(video)
        self.db.commit()
        self.db.refresh(video)  # подтягиваем id и created_at из БД
        return video

    def save(self, video: Video) -> Video:
        """Сохраняет изменения в уже существующей записи и фиксирует их."""
        self.db.commit()
        self.db.refresh(video)
        return video

    def delete(self, video: Video) -> None:
        """Удаляет запись о видео."""
        self.db.delete(video)
        self.db.commit()
