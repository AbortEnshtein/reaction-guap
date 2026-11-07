"""Ядро: утилиты безопасности (хэширование паролей и JWT-токены)."""

from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from app.config import settings


# --- Пароли ---------------------------------------------------------------

def hash_password(password: str) -> str:
    """Хэшируем пароль. Хранить пароль в открытом виде — нельзя."""
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


def verify_password(password: str, hashed: str) -> bool:
    """Проверяем пароль против сохранённого хэша."""
    return bcrypt.checkpw(password.encode("utf-8"), hashed.encode("utf-8"))


# --- JWT ------------------------------------------------------------------

def create_access_token(user_id: int) -> str:
    """Создаём JWT с указанием userId и сроком жизни."""
    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.jwt_expires_minutes
    )
    payload = {"sub": str(user_id), "exp": expires_at}
    return jwt.encode(
        payload, settings.jwt_secret_value, algorithm=settings.jwt_algorithm
    )


def decode_access_token(token: str) -> int | None:
    """Достаём userId из токена. Возвращает None, если токен невалиден."""
    try:
        payload = jwt.decode(
            token, settings.jwt_secret_value, algorithms=[settings.jwt_algorithm]
        )
        return int(payload["sub"])
    except (jwt.PyJWTError, KeyError, ValueError):
        return None
