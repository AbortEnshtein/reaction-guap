
from typing import Any

from pydantic import BaseModel


class TaskStatusOut(BaseModel):
    task_id: str
    status: str
    progress: TaskProgress | None = None
    result: Any = None
    error: str | None = None

class TaskProgress(BaseModel):
    current: int
    total: int