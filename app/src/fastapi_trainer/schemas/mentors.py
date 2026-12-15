import datetime as dt
import uuid
from typing import Literal

from pydantic import BaseModel, Field, field_validator, model_validator

from fastapi_trainer.catalog import BY_ID
from fastapi_trainer.models.mentor_request import MentorRequestStatus

# Корпуса для встреч. Тот же список — в frontend/src/lib/mentorship.ts.
Place = Literal["Б. Морская 67", "Гастелло 15", "Ленсовета 14"]

DAY_START = dt.time(7, 0)  # встречи — в часы работы корпусов
DAY_END = dt.time(22, 0)
MAX_MEETING = dt.timedelta(hours=4)


class MentorRequestIn(BaseModel):
    topic: str
    description: str = Field(min_length=1, max_length=2000)
    date: dt.date
    time_from: dt.time
    time_to: dt.time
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


    @model_validator(mode="after")
    def sane_time(self) -> "MentorRequestIn":
        if not (DAY_START <= self.time_from < self.time_to <= DAY_END):
            raise ValueError("время встречи — с 7:00 до 22:00, и конец позже начала")
        start = dt.datetime.combine(self.date, self.time_from)
        if dt.datetime.combine(self.date, self.time_to) - start > MAX_MEETING:
            raise ValueError("встреча не дольше 4 часов")
        return self


class RejectIn(BaseModel):
    reason: str = Field(min_length=1, max_length=500)


class MentorRequestOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    author: str  # имя автора; в менторстве все с почтой вуза, так что контакт виден своим
    topic: str
    description: str
    date: dt.date
    time_from: dt.time
    time_to: dt.time
    place: str
    status: MentorRequestStatus
    who_accepted: uuid.UUID | None
    mentor: str | None
    reject_reason: str | None
    created_at: dt.datetime
