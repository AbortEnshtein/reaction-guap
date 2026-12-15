import datetime as dt
import uuid

from pydantic import BaseModel, ConfigDict, Field

from fastapi_trainer.models.mentor_request import MentorRequestStatus


class MentorRequestIn(BaseModel):
    date: dt.date
    subject: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=2000)


class RejectIn(BaseModel):
    reason: str = Field(min_length=1, max_length=500)


class MentorRequestOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    user_id: uuid.UUID
    date: dt.date
    subject: str
    description: str
    status: MentorRequestStatus
    who_accepted: uuid.UUID | None
    reject_reason: str | None
    created_at: dt.datetime
