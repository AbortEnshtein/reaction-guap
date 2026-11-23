import time
from datetime import UTC, datetime

from sqlalchemy import delete

from fastapi_trainer.celery_app import celery_app
from fastapi_trainer.db import SessionLocal
from fastapi_trainer.models.user import User, UserCoockie


@celery_app.task(rate_limit="2/m", queue="emails")
def send_welcome_email(user_id: int):
    time.sleep(10)
    with SessionLocal() as session:
        user = session.get(User, user_id)
        if user is not None:
            print(f"Sending welcome email for {user.name}")
            return user.name
        raise ValueError(f"User {user_id} not found")


@celery_app.task()
def cleanup_expired_sessions():
    with SessionLocal() as session:
        res = session.execute(
            delete(UserCoockie).where(UserCoockie.expires < datetime.now(UTC))
        )
        session.commit()
        print(res.rowcount)
        return res.rowcount
