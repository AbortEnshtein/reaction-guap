"""Схемы пользователя и токена: что принимаем и что отдаём наружу."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    """Тело запроса на регистрацию."""

    email: EmailStr
    password: str = Field(min_length=8, description="Минимум 8 символов")


class UserLogin(BaseModel):
    """Тело запроса на вход."""

    email: EmailStr
    password: str


class UserRead(BaseModel):
    """Пользователь в ответах API. Никогда не отдаём хэш пароля."""

    model_config = ConfigDict(from_attributes=True)  # читаем из SQLAlchemy-модели

    id: int
    email: EmailStr
    is_active: bool
    created_at: datetime


class Token(BaseModel):
    """JWT-токен, выдаваемый при входе."""

    access_token: str
    token_type: str = "bearer"
