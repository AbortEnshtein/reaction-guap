import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, Field, field_validator

from fastapi_trainer.catalog import BY_ID
from fastapi_trainer.models.mentor_request import MentorRequestStatus

# Время и места встреч — как в макете. Тот же список — в frontend/src/lib/mentorship.ts.
Slot = Literal["12:10–13:40", "13:50–15:20", "15:30–17:00"]
Place = Literal["Б. Морская 67", "Гастелло 15", "Ленсовета 14"]


class MentorRequestIn(BaseModel):
    topic: str
    description: str = Field(min_length=1, max_length=2000)
    date: dt.date
    slot: Slot
    place: Place

    @field_validator("topic")
    @classmethod
    def topic_in_catalog(cls, v: str) -> str:
        if v not in BY_ID:
            raise ValueError("такой темы нет в каталоге")
        return v

    @field_validator("date")
    @classmethod
    def not_in_past(cls, v: dt.date) -> dt.date:
        if v < dt.date.today():
            raise ValueError("дата занятия уже прошла")
        return v


class RejectIn(BaseModel):
    reason: str = Field(min_length=1, max_length=500)


class MentorRequestOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    author: str  # имя автора; в менторстве все с почтой вуза, так что контакт виден своим
    topic: str
    description: str
    date: dt.date
    slot: str
    place: str
    status: MentorRequestStatus
    who_accepted: uuid.UUID | None
    mentor: str | None
    reject_reason: str | None
    created_at: dt.datetime
