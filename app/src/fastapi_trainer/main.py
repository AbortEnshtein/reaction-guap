import secrets
import uuid
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Annotated

from celery import chain, chord
from fastapi import Cookie, FastAPI, Form, HTTPException, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError

from fastapi_trainer.celery_app import celery_app
from fastapi_trainer.db import Base, SessionDep, engine
from fastapi_trainer.models.user import User, UserCoockie
from fastapi_trainer.schemas.progress import TaskProgress, TaskStatusOut
from fastapi_trainer.schemas.user import UserOut
from fastapi_trainer.security import (
    check_hash_password,
    check_hash_token,
    hash_password,
    hash_token,
)
from fastapi_trainer.tasks import (
    format_report,
    notify,
    send_welcome_email,
    slow_report,
    total_report,
    user_stats,
)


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
    try:
        r=send_welcome_email.delay(us.id)
        print(r.id)
    except ValueError:
        print("Ошибка отправки письма")
    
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

@app.get("/tasks/{task_id}")
def get_task(task_id: str) -> TaskStatusOut:
    meta = celery_app.backend.get_task_meta(task_id)
    status, info = meta["status"], meta["result"]
    out = TaskStatusOut(task_id=task_id, status=status)
    out.progress = TaskProgress(current=info['current'], total=info['total']) if status=="PROGRESS" else None
    out.result = info if status=="SUCCESS" else None
    out.error = f"{type(info).__name__}: {info}" if status=="FAILURE" else None
    return out

@app.post("/send2")
def task_send(user_id: uuid.UUID):
    r=user_stats.delay(user_id)
    return {"task_id": r.id}

@app.post("/send")
def task_send(seconds: int):
    r=slow_report.delay(seconds)
    return {"task_id": r.id}

@app.post("/reports/{user_id}")
def reports_user(user_id: uuid.UUID):
    r=chain(user_stats.s(user_id), format_report.s(), notify.si("отчет готов")).delay()
    return {"task_id": r.id}

@app.post("/reports")
def reports_all(session: SessionDep):
    ids=session.scalars(select(User.id)).all()
    r=chord(user_stats.s(id) for id in ids)(total_report.s())
    return {"task_id": r.id}
