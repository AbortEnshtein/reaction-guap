"""Настройки приложения.

Единый источник дефолтов — поля класса `Settings` ниже. Переопределять их
можно только переменными окружения процесса: корневой `.env` целиком
передаётся в контейнер через `env_file` в docker-compose.yml
(шаблон — `.env.example` в корне).

Приоритет значений: переменные окружения контейнера > дефолты ниже.
"""

from typing import Annotated, Literal

from pydantic import SecretStr, field_validator, model_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

#: Секрет по умолчанию — только для разработки. В prod запрещён (см. ниже).
_DEFAULT_JWT_SECRET = "change-me-in-production"
#: Алгоритмы, которые принимает PyJWT и которые разрешены в проекте.
_ALLOWED_JWT_ALGORITHMS = {"HS256", "HS384", "HS512"}

#: Статусы задания в очереди обработки (совпадают с ProcessingJob).
JOB_STATUSES = {"pending", "processing", "done", "failed", "canceled"}


class Settings(BaseSettings):
    """Единое место для всех настроек проекта."""

    model_config = SettingsConfigDict(
        case_sensitive=False,     # APP_NAME и app_name — одно и то же
        extra="ignore",           # лишние переменные в .env не ломают загрузку
    )

    # --- Приложение -------------------------------------------------------
    app_name: str = "University Site API"
    app_version: str = "0.1.0"
    # Окружение: dev | test | prod. От него зависят строгие проверки секретов.
    environment: Literal["dev", "test", "prod"] = "dev"
    debug: bool = False
    api_v1_prefix: str = "/api/v1"

    # --- CORS --------------------------------------------------------------
    # Временно разрешаем запросы с любых origins (для разработки).
    # В prod выставить False — тогда будут действовать cors_origins ниже.
    cors_allow_all_origins: bool = True
    # Список разрешённых origins для браузера. В env принимается JSON-список
    # (["http://a", "http://b"]) или строка через запятую ("http://a,http://b").
    # NoDecode запрещает pydantic-settings парсить значение как JSON —
    # строку обрабатывает валидатор _parse_cors_origins ниже.
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:3000"]

    # --- Файлы ----------------------------------------------------------------
    # Каталог для загруженных видеофайлов (относительно рабочей директории).
    upload_dir: str = "uploads/videos"
    # Каталог для извлечённого звука (wav-файлы после шумоподавления).
    audio_dir: str = "uploads/audio"
    # Таймаут сжатия одного видео через ffmpeg (секунды).
    ffmpeg_timeout_seconds: int = 300

    # --- Обработка через ffmpeg ------------------------------------------------
    # Частота дискретизации и число каналов для извлечённого звука.
    ffmpeg_audio_sample_rate: int = 16000
    ffmpeg_audio_channels: int = 1
    # Цепочка аудиофильтров для очистки звука от шума.
    # afftdn — подавление стационарного шума (FFT), highpass/lowpass — срез
    # неразборчивых низких/высоких частот. Меняйте под своё железо/записи.
    ffmpeg_denoise_audio_filter: str = "afftdn=nf=-25,highpass=f=80,lowpass=f=8000"
    # Таймаут извлечения/очистки звука (секунды).
    ffmpeg_audio_timeout_seconds: int = 120

    # --- Очередь обработки -----------------------------------------------------
    # Интервал опроса очереди воркером (секунды).
    queue_poll_interval_seconds: float = 1.0
    # Сколько раз пытаться обработать задание, прежде чем пометить failed.
    queue_max_attempts: int = 3

    # --- Распознавание речи (STT) -----------------------------------------------
    # Движок по умолчанию: "vosk" (лёгкий) | "faster_whisper" (тяжелее, точнее).
    stt_engine: Literal["vosk", "faster_whisper"] = "vosk"
    # Прогонять ли оба движка и сохранять оба результата для сравнения
    # (поля stt_results в БД). Дороже по времени, но позволяет выбрать движок.
    stt_compare_both: bool = False

    # Vosk: каталог модели и URL для автоматической загрузки, если модели нет.
    # Модель small-ru (~45 МБ) — минимальная нагрузка на CPU.
    vosk_model_dir: str = "models/vosk/vosk-model-small-ru-0.22"
    vosk_model_url: str = (
        "https://alphacephei.com/vosk/models/vosk-model-small-ru-0.22.zip"
    )

    # Faster-Whisper: размер модели HuggingFace, устройство и тип вычислений.
    # int8 на CPU — заметно легче, чем float32.
    whisper_model_size: str = "small"
    whisper_device: str = "cpu"
    whisper_compute_type: str = "int8"
    whisper_language: str = "ru"
    whisper_beam_size: int = 1

    # --- GigaChat ----------------------------------------------------------------
    # Авторизация OAuth: из API-ключа (base64 от client_id:client_secret)
    # получается access_token, который затем передаётся как Bearer. Ключ
    # выдаётся в личном кабинете https://developers.sber.ru/gigachat.
    gigachat_api_key: SecretStr = SecretStr("")
    gigachat_api_url: str = "https://gigachat.devices.sberbank.ru/api/v1/chat/completions"
    gigachat_model: str = "GigaChat-Pro"
    gigachat_temperature: float = 0.3
    gigachat_timeout_seconds: int = 60
    # OAuth-эндпоинт для получения access_token и scope запроса.
    gigachat_oauth_url: str = "https://ngw.devices.sberbank.ru:9443/api/v2/oauth"
    gigachat_scope: str = "GIGACHAT_API_PERS"
    # Проверка SSL-сертификата GigaChat. Отключайте (false) только в dev,
    # если сеть использует прокси с собственными (self-signed) сертификатами —
    # иначе запрос упадёт с SSL/CERTIFICATE_VERIFY_FAILED.
    gigachat_verify_ssl: bool = True
    # Путь к PEM-файлу с корневыми сертификатами (CA bundle) для проверки
    # сертификата GigaChat. Нужен за прокси с собственным CA: скачайте его
    # сертификат (crt/pem) и смонтируйте в контейнер. Если задан — имеет
    # приоритет над gigachat_verify_ssl.
    gigachat_ca_bundle: str = ""

    # --- Оценка времени ожидания (эмпирическая формула) --------------------------
    # Оценка для одного видео: base + k_compress*dur + k_transcribe*dur + analyze,
    # где dur — длительность видео в минутах (по умолчанию 1, если неизвестна).
    # Перед видео в очереди учитываются все предыдущие по той же формуле.
    queue_estimate_setup_sec: float = 6.0      # фиксированные расходы на задание
    queue_estimate_compress_sec_per_min: float = 1.0   # сжатие H.264 (veryfast)
    queue_estimate_transcribe_sec_per_min: float = 12.0  # распознавание речи
    queue_estimate_analyze_sec: float = 8.0    # запрос к GigaChat

    # --- База данных --------------------------------------------------------
    database_url: str = (
        "postgresql+psycopg://myuser:12345@db:5432/mydatabase"
    )
    # SQL-запросы в логах. Вынесено отдельно от debug: можно включить логи
    # БД в проде для отладки, не включая режим разработки.
    database_echo: bool = False
    # Размер пула соединений SQLAlchemy.
    database_pool_size: int = 5
    # Максимум дополнительных соединений сверх пула при пиковой нагрузке.
    database_max_overflow: int = 10
    # Проверка соединения перед выдачей из пула (защита от оборванных TCP).
    database_pool_pre_ping: bool = True

    # --- API-ключ ---------------------------------------------------------------
    # Статический ключ доступа ко всему API (/api/v1/*).
    # Если не задан — API работает без ключа (удобно для разработки);
    # если задан — каждый запрос обязан нести X-API-Key: <ключ>
    # (или ?api_key=... для прямой загрузки файлов браузером).
    api_key: SecretStr = SecretStr("")

    # --- JWT -----------------------------------------------------------------
    # SecretStr: значение не попадёт в repr/логи и трейсбеки.
    jwt_secret: SecretStr = SecretStr(_DEFAULT_JWT_SECRET)
    jwt_algorithm: str = "HS256"
    jwt_expires_minutes: int = 60 * 24  # токен живёт 1 сутки

    # --- Валидация значений --------------------------------------------------

    @field_validator("jwt_algorithm")
    @classmethod
    def _validate_jwt_algorithm(cls, value: str) -> str:
        if value not in _ALLOWED_JWT_ALGORITHMS:
            raise ValueError(
                "jwt_algorithm должен быть одним из "
                f"{sorted(_ALLOWED_JWT_ALGORITHMS)}, получено: {value!r}",
            )
        return value

    @field_validator("jwt_expires_minutes")
    @classmethod
    def _validate_jwt_expires_minutes(cls, value: int) -> int:
        if value <= 0:
            raise ValueError("jwt_expires_minutes должен быть положительным числом")
        return value

    @field_validator("database_pool_size", "database_max_overflow")
    @classmethod
    def _validate_pool(cls, value: int) -> int:
        if value < 0:
            raise ValueError("Параметры пула БД не могут быть отрицательными")
        return value

    @field_validator("cors_origins", mode="before")
    @classmethod
    def _parse_cors_origins(cls, value: object) -> object:
        """Принимаем и JSON-список, и строку через запятую (удобно в .env)."""
        if isinstance(value, str):
            value = value.strip()
            if value.startswith("["):  # JSON-список — отдаём как есть
                return value
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @model_validator(mode="after")
    def _check_production_security(self) -> "Settings":
        """В production запрещаем дефолтный или короткий JWT-секрет."""
        if self.environment != "prod":
            return self
        secret = self.jwt_secret.get_secret_value()
        if secret == _DEFAULT_JWT_SECRET or len(secret) < 32:
            raise ValueError(
                "В среде prod укажите надёжный JWT_SECRET (минимум 32 символа). "
                "Сгенерировать: openssl rand -hex 32",
            )
        return self

    # --- Удобные свойства -----------------------------------------------------

    @property
    def is_production(self) -> bool:
        """True в production-окружении."""
        return self.environment == "prod"

    @property
    def jwt_secret_value(self) -> str:
        """Секрет как обычная строка для библиотек (repr остаётся скрытым)."""
        return self.jwt_secret.get_secret_value()

    @property
    def api_key_configured(self) -> bool:
        """True, если API-ключ задан (тогда доступ только по ключу)."""
        return bool(self.api_key.get_secret_value())

    @property
    def api_key_value(self) -> str:
        """API-ключ как обычная строка для сравнения с заголовком запроса."""
        return self.api_key.get_secret_value()

    @property
    def gigachat_credentials_configured(self) -> bool:
        """True, если задан API-ключ GigaChat."""
        return bool(self.gigachat_api_key.get_secret_value())

    @property
    def gigachat_api_key_value(self) -> str:
        """API-ключ GigaChat как обычная строка."""
        return self.gigachat_api_key.get_secret_value()


# Глобальный объект настроек — импортируем его во всём приложении.
settings = Settings()
