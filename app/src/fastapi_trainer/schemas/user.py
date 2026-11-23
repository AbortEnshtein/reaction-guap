import uuid
from datetime import datetime

from pydantic import BaseModel


class UserOut (BaseModel):
    id: uuid.UUID
    name: str
    role: str

class Stats (BaseModel):
    user_id: uuid.UUID
    name: str
    sessions: int