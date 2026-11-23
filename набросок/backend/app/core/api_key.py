"""Глобальная авторизация API по статическому ключу.

Защищает все пути `/api/v1/*`: если в настройках задан `API_KEY`, каждый запрос
обязан передать ключ одним из способов:

* заголовок `X-API-Key: <ключ>`;
* `Authorization: Bearer <ключ>`;
* query-параметр `?api_key=<ключ>` — только для GET (нужно для тега <video>,
  который браузер запрашивает без возможности задать заголовки).

Сравнение — в константном времени (secrets.compare_digest). Когда API_KEY не
задан, доступ открыт (режим разработки) — это удобно, пока не появится ключ.
"""

from __future__ import annotations

import logging
import secrets

from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.config import settings

logger = logging.getLogger(__name__)

_UNAUTHORIZED = JSONResponse(
    content={"detail": "Неверный или отсутствующий API-ключ"},
    status_code=401,
    headers={"WWW-Authenticate": "Bearer"},
)


class ApiKeyMiddleware(BaseHTTPMiddleware):
    """Пропускает запрос только с валидным ключом доступа к API."""

    async def dispatch(self, request: Request, call_next):
        if not settings.api_key_configured:
            return await call_next(request)

        path = request.url.path
        # Защищаем только API-эндпоинты; /health и OpenAPI-доки остаются открытыми.
        prefix = settings.api_v1_prefix
        if path != prefix and not path.startswith(prefix + "/"):
            return await call_next(request)

        supplied = self._extract_key(request)
        if supplied is not None and secrets.compare_digest(
            supplied, settings.api_key_value
        ):
            return await call_next(request)

        logger.warning("Доступ запрещён: неверный/отсутствующий API-ключ (%s)", path)
        return _UNAUTHORIZED

    @staticmethod
    def _extract_key(request: Request) -> str | None:
        """Достаёт ключ из заголовка X-API-Key, Bearer-токена или query-параметра."""
        header_key = request.headers.get("X-API-Key")
        if header_key:
            return header_key.strip()

        authorization = request.headers.get("Authorization", "")
        if authorization.startswith("Bearer "):
            return authorization[len("Bearer ") :].strip()

        if request.method == "GET":
            query_key = request.query_params.get("api_key")
            if query_key:
                return query_key.strip()
        return None