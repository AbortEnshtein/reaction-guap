from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../.env", extra="ignore")
    database_url: str
    redis_url: str
    db_echo: bool = False
    media_dir: Path = Path("/media")
    chunk_size: int = 8 * 1024 * 1024
    max_upload_bytes: int = 16 * 1024**3
    max_duration_sec: int = 2 * 3600
    
    nsfw_backend: str = "nudenet"
    nsfw_review_score: float = 0.40
    nsfw_reject_score: float = 0.85
    nsfw_fake_score: float = 0.95
    nsfw_series_frames: int = 2
    nsfw_series_sec: float = 10.0

    asr_backend: str = "whisper"
    asr_time_limit: int = 90 * 60
    asr_fake_text: str = "это фальшивая расшифровка лекции"

    allow_wipe: bool = False

    models_dir: Path = Path("/models")
    asr_model: str = "small"
    asr_device: str = "cpu"
    asr_compute_type: str = "int8"
    asr_threads: int = 4

    topics_backend: str = "e5"
    topics_threads: int = 2

    nsfw_reject_frames: int = 2
    profanity_allowed: int = 100

    stuck_after_min: int = 180

    # Менторство доступно только пользователям с почтой вуза (через запятую, без @)
    university_domains: str = "guap.ru"

    def is_university_email(self, email: str) -> bool:
        domain = email.rsplit("@", 1)[-1].lower() if "@" in email else ""
        allowed = [d.strip().lower() for d in self.university_domains.split(",") if d.strip()]
        return any(domain == d or domain.endswith("." + d) for d in allowed)  # и поддомены: stud.guap.ru

settings = Settings()