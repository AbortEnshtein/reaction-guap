"""Подключение к базе данных: engine, сессии, базовый класс моделей."""

from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

from app.config import settings

# Движок — отвечает за подключение к БД. Параметры пула и логи берём из настроек:
# размер пула, доп. соединения под нагрузкой и проверка соединений (pool_pre_ping).
engine = create_engine(
    settings.database_url,
    echo=settings.database_echo,
    pool_size=settings.database_pool_size,
    max_overflow=settings.database_max_overflow,
    pool_pre_ping=settings.database_pool_pre_ping,
)

# Фабрика сессий — из неё мы получаем сессию для каждой операции с БД.
SessionLocal = sessionmaker(bind=engine, autocommit=False, autoflush=False)


class Base(DeclarativeBase):
    """Базовый класс, от которого наследуются все SQLAlchemy-модели."""


def get_db() -> "Session":
    """Зависимость FastAPI: открывает сессию и закрывает её после запроса."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
