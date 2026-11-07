"""Роутер пользователей: регистрация, вход, профиль."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.api.deps import get_current_user, get_user_repo
from app.core.security import create_access_token
from app.models import User
from app.repositories.user import UserRepository
from app.schemas.user import Token, UserCreate, UserLogin, UserRead
from app.services.user import UserService

router = APIRouter(prefix="/users", tags=["users"])


@router.post("/register", response_model=UserRead, status_code=status.HTTP_201_CREATED)
def register(
    payload: UserCreate,
    repo: UserRepository = Depends(get_user_repo),
) -> User:
    """Создаёт нового пользователя."""
    try:
        return UserService(repo).register(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc))


@router.post("/login", response_model=Token)
def login(
    payload: UserLogin,
    repo: UserRepository = Depends(get_user_repo),
) -> Token:
    """Проверяет email+пароль и выдаёт JWT-токен."""
    try:
        user = UserService(repo).authenticate(payload)
    except ValueError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail=str(exc))

    return Token(access_token=create_access_token(user.id))


@router.get("/me", response_model=UserRead)
def me(current_user: User = Depends(get_current_user)) -> User:
    """Возвращает профиль текущего пользователя (по токену)."""
    return current_user
