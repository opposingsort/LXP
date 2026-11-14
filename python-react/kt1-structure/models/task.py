from pydantic import BaseModel, field_validator


class Category(BaseModel):
    name: str
    color: str


class TaskBase(BaseModel):
    title: str
    description: str = ""
    is_completed: bool = False
    category: Category

    # TODO: Сделай strip перед проверкой длины
    @field_validator("title")
    @classmethod
    def check_title(cls, value):
        value = value.strip()
        if len(value) < 3:
            raise ValueError("Название задачи должно быть не короче 3 символов")
        return value


class TaskCreate(TaskBase):
    # служебное поле, клиенту не отдаем
    internal_note: str = ""


class Task(TaskCreate):
    id: int


# то, что возвращаем клиенту (без internal_note)
class TaskOut(TaskBase):
    id: int
