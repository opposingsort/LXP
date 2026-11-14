from datetime import datetime

from pydantic import BaseModel, Field, field_validator

from models.task import now


class CommentCreate(BaseModel):
    text: str

    @field_validator("text")
    @classmethod
    def check_text(cls, value):
        value = value.strip()
        if value == "":
            raise ValueError("Комментарий не может быть пустым")
        return value


class Comment(BaseModel):
    id: int
    task_id: int
    author: str
    text: str
    created_at: datetime = Field(default_factory=now)


# запись в ленте событий
class Activity(BaseModel):
    id: int
    text: str
    created_at: datetime = Field(default_factory=now)
