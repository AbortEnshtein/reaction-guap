from dataclasses import asdict
from typing import Annotated

from fastapi import APIRouter, HTTPException, Query
from sqlalchemy import func, select

from fastapi_trainer.catalog import BY_ID, COURSE, EXAMS, GRADES, TOPICS, count_videos
from fastapi_trainer.db import SessionDep
from fastapi_trainer.models import Video
from fastapi_trainer.models.user import User
from fastapi_trainer.models.video import VideoStatus
from fastapi_trainer.schemas.catalog import CatalogOut, GradeOut, SectionOut, TopicOut
from fastapi_trainer.schemas.watch import PublicVideo, TopicVideosOut

router = APIRouter(prefix="/catalog", tags=["catalog"])


@router.get("", response_model=CatalogOut)
def get_catalog(session: SessionDep) -> CatalogOut:
    video_topics = session.scalars(
        select(Video.topics).where(Video.status == VideoStatus.approved)
    ).all()
    n = count_videos(video_topics)

    return CatalogOut(
        course=[SectionOut(id=k, glyph=g, title=t, videos=n.course[k]) for k, (g, t) in COURSE.items()],
        exams=[SectionOut(id=k, glyph=g, title=t, videos=n.exams[k]) for k, (g, t) in EXAMS.items()],
        grades=[
            GradeOut(grade=g, title=t, blocks=list(b), videos=n.grades[g])
            for g, (t, b) in GRADES.items()
        ],
        topics=[TopicOut(**asdict(t), videos=n.topics[t.id]) for t in TOPICS],
    )
    
@router.get("/topics/{topic_id}/videos")
def topic_videos(
    topic_id: str,
    session: SessionDep,
    limit: Annotated[int, Query(ge=1, le=100)] = 24,
    offset: Annotated[int, Query(ge=0)] = 0,
) -> TopicVideosOut:
    if topic_id not in BY_ID:
        raise HTTPException(404, "Такой темы нет")
    where = (Video.status == VideoStatus.approved, Video.topics.contains([topic_id]))
    total = session.scalar(select(func.count()).select_from(Video).where(*where))
    rows = session.execute(
        select(Video, User.name)
        .join(User, User.id == Video.owner_id)
        .where(*where)
        .order_by(Video.created_at.desc(), Video.id)
        .limit(limit)
        .offset(offset)
    ).all()
    return TopicVideosOut(total=total, items=[PublicVideo.of(v, name) for v, name in rows])