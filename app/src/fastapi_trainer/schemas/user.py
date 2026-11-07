import uuid
from datetime import datetime
from pydantic import BaseModel

class UserOut (BaseModel):
    id: uuid.UUID
    name: str