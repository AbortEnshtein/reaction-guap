"""Клиент GigaChat API (авторизация по OAuth-токену из API-ключа).

API-ключ из личного кабинета (base64 от client_id:client_secret) нельзя
передавать напрямую как Bearer — GigaChat отвечает 401. Рабочий флоу:
1) запросить access_token на OAuth-эндпоинте: `Authorization: Basic <api_key>`
   + обязательный заголовок `RqUID` (uuid) + scope в теле запроса;
2) токен передавать в `POST /chat/completions` как `Bearer <access_token>`.
Токен кэшируется до expires_at (минус запас в 60 секунд) и обновляется
автоматически, в т.ч. при непредвиденном 401.

Промт построен так, чтобы модель всегда возвращала JSON: предметная область
видео + 3–5 очень простых повторяемых тегов.
"""

from __future__ import annotations

import json
import logging
import re
import threading
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

from app.config import settings

logger = logging.getLogger(__name__)

#: Каноническое значение для «не понятно, о чём видео».
UNDEFINED_SUBJECT = "неопределено"

#: Системный промт: определяем предметную область и простые повторяемые теги.
ANALYZE_SYSTEM_PROMPT = """\
Ты — анализатор учебных видеоматериалов. По расшифровке речи (транскрипции) \
видео определи предметную область и теги.

Правила:
1. subject_area — занимаемая предметная область одним словом или коротким \
словосочетанием (например: "математика", "физика", "история", "информатика", \
"биология", "химия", "обществознание", "литература", "русский язык", \
"английский язык", "физкультура", "музыка", "искусство", "философия", \
"география"). Если определить область НЕВОЗМОЖНО (нет речи, речь неразборчива, \
мусорный текст, фоновый шум) — верни ровно "{undefined}".
2. tags — список из 3–5 очень простых тегов (одно-два слова, нижний регистр). \
Теги должны быть типовыми и повторяться у разных видео одной тематики \
(например: "лекция", "формулы", "экзамен", "практика", "тест", \
"домашнее задание", "разбор задач"). ИЗБЕГАЙ уникальных имён, фамилий и \
редких слов — они не должны попадать в теги.
3. Если область не определена — tags должен быть ровно ["{undefined}"].

Ответь СТРОГО в формате JSON без пояснений и без markdown-разметки следующего вида:
{{"subject_area": "…", "tags": ["…", "…"]}}
""".format(undefined=UNDEFINED_SUBJECT)


@dataclass
class AnalysisResult:
    """Результат анализа транскрипции через GigaChat."""

    subject_area: str
    #: Простые повторяемые теги (минимум, лёгкие для кластеризации).
    tags: list[str] = field(default_factory=list)
    #: Сырой ответ модели (для отладки).
    raw_response: str | None = None


class GigaChatError(RuntimeError):
    """Ошибка при работе с GigaChat API."""


class GigaChatClient:
    """Тонкий клиент над REST API GigaChat (OAuth: api-ключ -> access_token)."""

    # --- Кэш access_token: общий для всех экземпляров клиента ---------------
    _access_token: str | None = None
    #: Unix-время (сек), до которого токен действителен.
    _token_expires_at: float = 0.0
    _token_lock = threading.Lock()

    def _ensure_credentials(self) -> None:
        if not settings.gigachat_credentials_configured:
            raise GigaChatError(
                "Не задан API-ключ GigaChat (GIGACHAT_API_KEY). "
                "Вставьте его в .env — см. .env.example."
            )

    def _ensure_token(self) -> str:
        """Возвращает действующий access_token, получая его при необходимости.

        Токен живёт ~30 минут; с запасом в 60 секунд делаем обновление,
        чтобы не ловить 401 на стыке сроков. Блокировка защищает от гонки
        между потоками (например, несколькими уведомлениями воркера).
        """
        now = time.time()
        if self._access_token and now < self._token_expires_at - 60:
            return self._access_token
        with self._token_lock:
            # Повторная проверка внутри блокировки: другой поток мог уже обновить.
            if self._access_token and now < self._token_expires_at - 60:
                return self._access_token
            token, expires_at = self._fetch_token()
            self._access_token = token
            self._token_expires_at = expires_at
            return token

    def _fetch_token(self) -> tuple[str, float]:
        """Запрашивает OAuth-токен по API-ключу. Возвращает (token, expires_at_unix)."""
        try:
            import httpx
        except ImportError as exc:  # pragma: no cover
            raise GigaChatError(
                "Пакет 'httpx' не установлен. Добавьте его в зависимости: "
                "pip install httpx"
            ) from exc

        try:
            response = httpx.post(
                settings.gigachat_oauth_url,
                headers={
                    "Authorization": f"Basic {settings.gigachat_api_key_value}",
                    "RqUID": str(uuid.uuid4()),
                    "Content-Type": "application/x-www-form-urlencoded",
                    "Accept": "application/json",
                },
                data={"scope": settings.gigachat_scope},
                timeout=settings.gigachat_timeout_seconds,
                verify=self._resolve_verify(),
            )
            response.raise_for_status()
            payload = response.json()
        except httpx.HTTPError as exc:
            raise GigaChatError(
                self._humanize_error(exc, context="получение OAuth-токена")
            ) from exc

        token = payload.get("access_token")
        if not token:
            raise GigaChatError(
                f"Неожиданный формат ответа OAuth GigaChat: {payload}"
            )
        expires_at_ms = payload.get("expires_at")
        if isinstance(expires_at_ms, (int, float)) and expires_at_ms > 0:
            expires_at = expires_at_ms / 1000.0
        else:  # сервер не прислал срок — считаем токен живым полчаса
            expires_at = time.time() + 30 * 60
        logger.debug("GigaChat: получен access_token (действует до %s)", expires_at)
        return token, expires_at

    def chat(self, messages: list[dict], temperature: float | None = None) -> str:
        """Отправляет список сообщений и возвращает текст ответа модели."""
        self._ensure_credentials()
        try:
            import httpx
        except ImportError as exc:  # pragma: no cover
            raise GigaChatError(
                "Пакет 'httpx' не установлен. Добавьте его в зависимости: "
                "pip install httpx"
            ) from exc

        body: dict = {
            "model": settings.gigachat_model,
            "messages": messages,
            "temperature": temperature or settings.gigachat_temperature,
        }

        def _send(auth_token: str) -> httpx.Response:
            return httpx.post(
                settings.gigachat_api_url,
                headers={
                    "Authorization": f"Bearer {auth_token}",
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
                json=body,
                timeout=settings.gigachat_timeout_seconds,
                verify=self._resolve_verify(),
            )

        try:
            response = _send(self._ensure_token())
            if response.status_code == 401:
                # Токен истёк раньше заявленного срока — получаем новый и повторяем.
                logger.info("GigaChat вернул 401 — обновляем access_token и повторяем")
                self._access_token = None
                response = _send(self._ensure_token())
            response.raise_for_status()
            payload = response.json()
        except httpx.HTTPError as exc:
            raise GigaChatError(self._humanize_error(exc)) from exc

        try:
            return payload["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise GigaChatError(
                f"Неожиданный формат ответа GigaChat: {payload}"
            ) from exc

    def _resolve_verify(self) -> bool | str:
        """Что передать в httpx как verify.

        Если задан путь к CA-бандлу — используем его (приоритетнее флага
        gigachat_verify_ssl), иначе обычный флаг проверки сертификата.
        """
        bundle = (settings.gigachat_ca_bundle or "").strip()
        if not bundle:
            return settings.gigachat_verify_ssl
        path = Path(bundle)
        if not path.is_file():
            raise GigaChatError(
                f"CA-бандл не найден: {path} (GIGACHAT_CA_BUNDLE). "
                "Укажите путь к PEM-файлу с корневыми сертификатами."
            )
        return str(path)

    @staticmethod
    def _humanize_error(exc: httpx.HTTPError, context: str = "") -> str:
        """Переводит низкоуровневые ошибки HTTP в понятное сообщение."""
        message = str(exc)
        prefix = "Ошибка запроса к GigaChat"
        if context:
            prefix += f" ({context})"
        prefix += ": "
        if "CERTIFICATE_VERIFY_FAILED" in message or "certificate verify failed" in message:
            return (
                prefix + "не удалось проверить SSL-сертификат "
                f"({message}). Если сеть использует прокси/перехватчик с "
                "самоподписанным сертификатом — укажите путь к его CA в "
                "GIGACHAT_CA_BUNDLE (например, /app/certs/ca.pem) или в dev "
                "временно отключите проверку: GIGACHAT_VERIFY_SSL=false."
            )
        if "401" in message:
            return (
                prefix + message + ". Проверьте GIGACHAT_API_KEY: ключ должен быть "
                "актуальным и выпущен в личном кабинете "
                "https://developers.sber.ru/gigachat."
            )
        return prefix + message

    # --- Анализ транскрипции ---------------------------------------------------

    def analyze_transcript(self, transcript: str) -> AnalysisResult:
        """Определяет предметную область и теги видео по расшифровке."""
        if not transcript or not transcript.strip():
            return AnalysisResult(subject_area=UNDEFINED_SUBJECT, tags=[UNDEFINED_SUBJECT])

        user_message = (
            "Вот расшифровка речи из видео (транскрипция). "
            "Определи предметную область и теги:\n\n"
            f"<транскрипция>\n{transcript[:12000]}\n</транскрипция>"
        )
        raw = self.chat(
            [
                {"role": "system", "content": ANALYZE_SYSTEM_PROMPT},
                {"role": "user", "content": user_message},
            ]
        )
        return self._parse_response(raw)

    @staticmethod
    def _parse_response(raw: str) -> AnalysisResult:
        """Достаёт JSON из ответа модели (устойчиво к markdown-обёртке)."""
        text = (raw or "").strip()
        # Вырезаем ```json ... ``` если модель обернула ответ в блок кода.
        fence = re.search(r"```(?:json)?\s*(.*?)\s*```", text, re.DOTALL)
        if fence:
            text = fence.group(1).strip()
        # Иначе берём от первой { до последней }.
        start, end = text.find("{"), text.rfind("}")
        if start != -1 and end > start:
            text = text[start : end + 1]

        try:
            data = json.loads(text)
        except json.JSONDecodeError:
            logger.warning("GigaChat вернул не-JSON ответ: %r", raw)
            return AnalysisResult(
                subject_area=UNDEFINED_SUBJECT,
                tags=[UNDEFINED_SUBJECT],
                raw_response=raw,
            )

        subject_area = str(data.get("subject_area") or UNDEFINED_SUBJECT).strip()[:255]
        raw_tags = data.get("tags") or []
        tags = []
        for tag in raw_tags:
            value = str(tag).strip().lower()[:50]
            if value and value not in tags:
                tags.append(value)
        if not tags:
            tags = [subject_area if subject_area != UNDEFINED_SUBJECT else "видео"]
        return AnalysisResult(
            subject_area=subject_area, tags=tags[:10], raw_response=raw
        )
