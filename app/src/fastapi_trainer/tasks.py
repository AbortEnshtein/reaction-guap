import time
import uuid
from datetime import UTC, datetime

from celery.exceptions import Ignore, SoftTimeLimitExceeded, TimeLimitExceeded
from sqlalchemy import delete, func, select

from fastapi_trainer.celery_app import celery_app
from fastapi_trainer.db import SessionLocal
from fastapi_trainer.models.user import User, UserCoockie
from fastapi_trainer.schemas.user import Stats


@celery_app.task(pydantic=True, queue="reports")
def user_stats(user_id) -> Stats:
    time.sleep(2)
    with SessionLocal() as session:
        count = session.scalar(
            select(func.count())
            .select_from(UserCoockie)
            .where(
                UserCoockie.user_id == user_id, UserCoockie.expires > datetime.now(UTC)
            )
        )
        user = session.get(User, user_id)
        if user is None:
            raise ValueError
        return Stats(user_id=user_id, name=user.name, sessions=count)


@celery_app.task(pydantic=True, queue="reports")
def format_report(stats: Stats):
    if stats.sessions == 0:
        raise ValueError(f"У пользователя {stats.name} нет активных сессий")
    return f"Пользователь {stats.name}: {stats.sessions} активных сессий"


@celery_app.task(pydantic=True, queue="reports")
def total_report(all_stats: list[Stats]):
    print(all_stats)
    return {
        "users": len(all_stats),
        "sessions": sum([i['sessions'] for i in all_stats]),
    }


@celery_app.task(rate_limit="2/m", queue="emails")
def send_welcome_email(user_id: int):
    time.sleep(10)
    with SessionLocal() as session:
        user = session.get(User, user_id)
        if user is not None:
            print(f"Sending welcome email for {user.name}")
            return user.name
        raise ValueError(f"User {user_id} not found")


@celery_app.task(time_limit=45, soft_time_limit=40, bind=True, queue="reports")
def slow_report(self, seconds: int):
    try:
        self.update_state(state="PROGRESS", meta={"current": 0, "total": seconds})
        for i in range(seconds):
            time.sleep(1)
            self.update_state(
                state="PROGRESS", meta={"current": i + 1, "total": seconds}
            )
            print(f"шаг {i}")
    except SoftTimeLimitExceeded as e:
        return {"current": i, "total": seconds, "partial": True}

    return {"current": seconds, "total": seconds, "partial": False}


@celery_app.task()
def cleanup_expired_sessions():
    with SessionLocal() as session:
        res = session.execute(
            delete(UserCoockie).where(UserCoockie.expires < datetime.now(UTC))
        )
        session.commit()
        print(res.rowcount)
        return res.rowcount


@celery_app.task(queue="reports")
def notify(text: str):
    print(text)
