from datetime import UTC, datetime, timedelta
from sqlalchemy import select 
from fastapi import Cookie, Depends, FastAPI, HTTPException, Request, Response, Form
from sqlalchemy.exc import IntegrityError
from sqlalchemy import delete
from fastapi_trainer.models.user import User, UserCoockie
from fastapi_trainer.schemas.user import UserOut
from typing import Annotated
from fastapi.middleware.cors import CORSMiddleware
from fastapi_trainer.db import SessionDep
from contextlib import asynccontextmanager
from fastapi_trainer.db import Base, engine
import secrets
from fastapi_trainer.security import hash_password, check_hash_password, hash_token, check_hash_token

@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)    # при старте: создать недостающие таблицы
    yield                               # приложение работает
    engine.dispose()   

# main.py
from fastapi import FastAPI

app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5500"],  # адрес Live Server
    allow_credentials=True,                    # разрешить cookie
    allow_methods=["*"],
    allow_headers=["*"],
)
                 # при остановке: закрыть соединения




def start_login_session(session: SessionDep,
                         response: Response, 
                         user: User):
    token = secrets.token_urlsafe(32)
    cookie = UserCoockie(value=hash_token(token), user_id=user.id, expires=datetime.now(UTC) + timedelta(seconds=3600))
    session.add(cookie)
    response.set_cookie(key="session", value=token, max_age=3600, httponly=True, samesite="lax")

@app.get("/me")
def me(session: SessionDep,
       token: Annotated[str | None, Cookie(alias="session")]=None) -> UserOut:
    if token is None:
        raise HTTPException(401, "Неавторизован")
    login=session.get(UserCoockie, hash_token(token))
    if login is None or login.expires < datetime.now(UTC):
        raise HTTPException(401, "Неавторизован")
    return session.get(User, login.user_id)


    

@app.post("/register")
def reg(session: SessionDep,
         response: Response,
         name: Annotated[str, Form()],
         password: Annotated[str, Form()]) -> UserOut:
    us=User(name=name, password_hash=hash_password(password))
    session.add(us)
    try:
        session.flush()
    except IntegrityError:
        session.rollback()
        raise HTTPException(409, "Имя занято")
    start_login_session(session, response, us)
    session.commit()
    return us

@app.post("/login")
def log(session: SessionDep,
         response: Response,
         name: Annotated[str, Form()],
         password: Annotated[str, Form()]) -> UserOut:
    us=session.scalar(select(User).where(User.name==name))
    if us is None or not check_hash_password(password, us.password_hash):
        raise HTTPException(401, "Неверное имя или пароль")
    start_login_session(session, response, us)
    session.commit()
    return us

@app.post("/logout")
def logout(session: SessionDep,
         response: Response,
         token: Annotated[str | None, Cookie(alias="session")] = None):
    
    if token:
        session.execute(
            delete(UserCoockie)
            .where(UserCoockie.value == hash_token(token))
        )
        session.commit()
    response.delete_cookie("session")
    return {"message": "logged out"}

    