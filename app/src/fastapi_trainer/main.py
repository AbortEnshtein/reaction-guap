import os
import secrets
import uuid
from contextlib import asynccontextmanager
from datetime import UTC, datetime, timedelta
from typing import Annotated

from fastapi import Cookie, FastAPI, Form, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import delete, func, select
from sqlalchemy.exc import IntegrityError
from fastapi_trainer.mentors import handlers
from fastapi_trainer.celery_app import celery_app
from fastapi_trainer.config import settings
from fastapi_trainer.db import SessionDep, engine
from fastapi_trainer.deps import CurrentUser, ModeratorUser
from fastapi_trainer.media import ProbeError, probe
from fastapi_trainer.models import Video
from fastapi_trainer.models.upload import UploadChunk
from fastapi_trainer.models.user import User, UserCoockie
from fastapi_trainer.routers import admin, catalog, moderation, uploads, video, watch
from fastapi_trainer.routers.uploads import discard_upload, get_own_upload
from fastapi_trainer.schemas.progress import TaskProgress, TaskStatusOut
from fastapi_trainer.schemas.upload import UploadComplete, UploadCompleted
from fastapi_trainer.schemas.user import UserOut
from fastapi_trainer.security import (
    check_hash_password,
    hash_password,
    hash_token,
)
from fastapi_trainer.storage import original_path, upload_path
from fastapi_trainer.tasks import (
    send_welcome_email,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    engine.dispose()   

app = FastAPI(lifespan=lifespan)
app.include_router(uploads.router)
app.include_router(video.router)
app.include_router(admin.router)
app.include_router(moderation.router)
app.include_router(catalog.router)
app.include_router(watch.router)
app.include_router(handlers.router)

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
def me(user: CurrentUser) -> UserOut:
    return user

@app.get("/moderation/ping")
def moderation_ping(user: ModeratorUser):
    return {"ok": True, "moderator": user.name}
    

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

