"""Заново проставить темы всем видео с расшифровкой — без повторной обработки видео.

python -m fastapi_trainer.ml.topics.retag
"""
import sys

from sqlalchemy import select

from fastapi_trainer.catalog import BY_ID, known
from fastapi_trainer.config import settings
from fastapi_trainer.db import SessionLocal
from fastapi_trainer.ml.topics import get_classifier
from fastapi_trainer.models import Video
from fastapi_trainer.models.transcript import VideoTranscript


def main() -> None:
    if settings.topics_backend == "none":
        sys.exit("TOPICS_BACKEND=none — у всех видео стёрлись бы темы. Включи e5 и повтори.")
    clf = get_classifier()
    with SessionLocal() as session:
        rows = session.execute(
            select(Video, VideoTranscript.segments)
            .join(VideoTranscript, VideoTranscript.video_id == Video.id)
            .order_by(Video.created_at)
        ).all()
        for video, segments in rows:
            result = clf.classify(" ".join(s["text"] for s in segments))
            video.topics = known(result.topics)
            names = ", ".join(BY_ID[t].title for t in video.topics) or "нет"
            print(f"{video.title[:55]:55}  химия {result.chemistry:4.0%}  {names}")
        session.commit()
    print(f"готово: {len(rows)} видео")


if __name__ == "__main__":
    main()