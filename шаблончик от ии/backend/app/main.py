"""Точка входа приложения."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.users import router as users_router
from app.api.v1.videos import router as videos_router
from app.config import settings
from app.core.api_key import ApiKeyMiddleware
from app.services.queue import QueueWorker

logger = logging.getLogger(__name__)

#: Фоновая нить, обрабатывающая очередь видео (создаётся при старте).
_worker: QueueWorker | None = None


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Запускает фоновый воркер очереди и останавливает его при завершении."""
    global _worker
    _worker = QueueWorker()
    _worker.start()
    logger.info("Фоновый воркер очереди запущен")
    try:
        yield
    finally:
        _worker.stop()
        _worker.join(timeout=10)
        _worker = None


def create_app() -> FastAPI:
    """Собираем приложение: базовая конфигурация + все роутеры."""
    app = FastAPI(title=settings.app_name, debug=settings.debug, lifespan=lifespan)

    # CORS: пока разрешаем любые origins (cors_allow_all_origins=True).
    # Внимание: "*" несовместим с allow_credentials=True по спецификации,
    # поэтому при открытом CORS credentials отключаем (JWT идёт в заголовке,
    # а не в cookie, так что это безопасно).
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"] if settings.cors_allow_all_origins else settings.cors_origins,
        allow_credentials=not settings.cors_allow_all_origins,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Глобальная проверка API-ключа (активируется, когда задан API_KEY в .env).
    # Middleware регистрируем ПЕРЕД CORS: он обрабатывает только /api/v1/*.
    app.add_middleware(ApiKeyMiddleware)

    # Простой healthcheck для проверки, что сервис жив
    @app.get("/health", tags=["system"])
    def health() -> dict[str, str]:
        return {"status": "ok"}

    # Версионируем API: prefix из настроек (по умолчанию /api/v1)
    app.include_router(users_router, prefix=settings.api_v1_prefix)
    app.include_router(videos_router, prefix=settings.api_v1_prefix)

    return app


# Переменную `app` ищет uvicorn: uvicorn app.main:app
app = create_app()
