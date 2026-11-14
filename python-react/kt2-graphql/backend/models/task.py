from pydantic import BaseModel, field_validator


class Category(BaseModel):
    id: int
    name: str
    color: str


class TaskBase(BaseModel):
    title: str
    description: str = ""
    is_completed: bool = False

    @field_validator("title")
    @classmethod
    def check_title(cls, value):
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Название задачи должно быть не короче 3 символов")
        return value


class TaskCreate(TaskBase):
    category_id: int
    internal_note: str = ""


class Task(TaskBase):
    id: int
    category: Category
    internal_note: str = ""


class TaskOut(TaskBase):
    id: int
    category: Category
