from celery import Celery

from fastapi_trainer.config import settings

celery_app = Celery(
    "fastapi_trainer",
    broker=settings.redis_url,
    backend=settings.redis_url,
    include=["fastapi_trainer.tasks"],  
)

celery_app.conf.beat_schedule = {
    "cleanup-sessions": {
        "task": "fastapi_trainer.tasks.cleanup_expired_sessions",
        "schedule": 3600,  
        "options": {"expires": 3600},
    },
}

celery_app.conf.timezone = "UTC"
celery_app.conf.task_track_started = True
celery_app.conf.task_acks_late = True
celery_app.conf.task_reject_on_worker_lost = True
celery_app.conf.worker_prefetch_multiplier = 1
celery_app.conf.broker_transport_options = {"visibility_timeout": 60}


celery_app.conf.task_routes = {
    "fastapi_trainer.tasks.send_welcome_email": {"queue": "emails"},
    "fastapi_trainer.tasks.user_stats": {"queue": "reports"},
}