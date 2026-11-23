"""Сервис пользователя: бизнес-логика регистрации и входа."""

from app.core.security import hash_password, verify_password
from app.models import User
from app.repositories.user import UserRepository
from app.schemas.user import UserCreate, UserLogin


class UserService:
    """Операции с пользователями. Ничего не знает про HTTP и SQL."""

    def __init__(self, repo: UserRepository):
        self.repo = repo

    def register(self, data: UserCreate) -> User:
        """Регистрация: проверяем уникальность email, хэшируем пароль."""
        if self.repo.get_by_email(data.email):
            raise ValueError("Пользователь с таким email уже существует")

        return self.repo.create(
            email=data.email,
            hashed_password=hash_password(data.password),
        )

    def authenticate(self, data: UserLogin) -> User:
        """Вход: ищем пользователя и проверяем пароль."""
        user = self.repo.get_by_email(data.email)
        if user is None or not verify_password(data.password, user.hashed_password):
            raise ValueError("Неверный email или пароль")

        return user
