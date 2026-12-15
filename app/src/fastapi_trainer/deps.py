
from datetime import UTC, datetime
from typing import Annotated

from fastapi import Cookie, Depends, HTTPException

from fastapi_trainer.db import SessionDep
from fastapi_trainer.models.user import User, UserCoockie, UserRole
from fastapi_trainer.security import hash_token


def get_current_user(
    session: SessionDep,
    token: Annotated[str | None, Cookie(alias="session")] = None,
) -> User:
    if token is None:
        raise HTTPException(401, "Неавторизован")
    login = session.get(UserCoockie, hash_token(token))
    if login is None or login.expires < datetime.now(UTC):
        raise HTTPException(401, "Неавторизован")
    user = session.get(User, login.user_id)
    if user is None:
        raise HTTPException(401, "Неавторизован")
    return user

def require_role(*roles: UserRole):
    def checker(user: CurrentUser) -> User:
        if user.role not in roles:
            raise HTTPException(403, "Недостаточно прав")
        return user
    return checker

ModeratorUser = Annotated[User, Depends(require_role(UserRole.moderator, UserRole.admin))]
AdminUser = Annotated[User, Depends(require_role(UserRole.admin))]
CurrentUser = Annotated[User, Depends(get_current_user)]

def require_university(user: CurrentUser) -> User:
    """Почта вуза (студенты @st.guap.ru, сотрудники @guap.ru) или персонал сайта."""
    if not (user.is_university or user.role in (UserRole.moderator, UserRole.admin)):
        raise HTTPException(403, "Доступно только с почтой ГУАП (@st.guap.ru или @guap.ru)")
    return user


UniversityUser = Annotated[User, Depends(require_university)]
