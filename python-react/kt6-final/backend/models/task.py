from datetime import datetime, timezone
from typing import Literal

from pydantic import BaseModel, Field, field_validator


def now():
    return datetime.now(timezone.utc)


class TaskCreate(BaseModel):
    title: str
    description: str = ""
    assignee: str | None = None

    @field_validator("title")
    @classmethod
    def check_title(cls, value):
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Название задачи должно быть не короче 3 символов")
        return value


class TaskUpdate(BaseModel):
    status: Literal["todo", "in_progress", "done"] | None = None
    assignee: str | None = None


class Task(BaseModel):
    id: int
    title: str
    description: str
    status: Literal["todo", "in_progress", "done"] = "todo"
    author: str
    assignee: str | None = None
    created_at: datetime = Field(default_factory=now)
