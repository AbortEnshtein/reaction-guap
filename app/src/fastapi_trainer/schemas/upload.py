import uuid
from typing import Annotated

from pydantic import BaseModel, Field, StringConstraints


class UploadCreate(BaseModel):
    filename: str = Field(max_length=255)
    size: int = Field(gt=0)
    content_type: str = Field(default="", max_length=100)


class UploadInfo(BaseModel):
    upload_id: uuid.UUID
    chunk_size: int
    total_chunks: int
    received: list[int]


class UploadComplete(BaseModel):
    title: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]


class UploadCompleted(BaseModel):
    video_id: uuid.UUID