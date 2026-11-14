import strawberry

import db
from models.task import Task


@strawberry.type
class CategoryType:
    id: int
    name: str
    color: str


@strawberry.type
class TaskType:
    id: int
    title: str
    description: str
    is_completed: bool
    category: CategoryType


# pydantic модель -> тип для graphql (internal_note наружу не попадает)
def to_task_type(task):
    category = CategoryType(id=task.category.id, name=task.category.name, color=task.category.color)
    return TaskType(
        id=task.id,
        title=task.title,
        description=task.description,
        is_completed=task.is_completed,
        category=category,
    )


@strawberry.type
class Query:
    @strawberry.field
    def all_tasks(self) -> list[TaskType]:
        res = []
        for t in db.tasks:
            res.append(to_task_type(t))
        return res

    @strawberry.field
    def task(self, id: int) -> TaskType | None:
        t = db.get_task(id)
        if t is None:
            return None
        return to_task_type(t)

    @strawberry.field
    def categories(self) -> list[CategoryType]:
        res = []
        for c in db.categories:
            res.append(CategoryType(id=c.id, name=c.name, color=c.color))
        return res


@strawberry.type
class Mutation:
    @strawberry.mutation
    def create_task(self, title: str, category_id: int, description: str = "") -> TaskType:
        title = title.strip()
        if len(title) < 3:
            raise ValueError("Название задачи должно быть не короче 3 символов")
        category = db.get_category(category_id)
        if category is None:
            raise ValueError("Категория не найдена")
        task = Task(id=db.next_task_id(), title=title, description=description, category=category)
        db.tasks.append(task)
        return to_task_type(task)

    # TODO: Сделай переключение выполнено / не выполнено
    @strawberry.mutation
    def complete_task(self, id: int) -> TaskType:
        task = db.get_task(id)
        if task is None:
            raise ValueError("Задача не найдена")
        task.is_completed = not task.is_completed
        return to_task_type(task)

    @strawberry.mutation
    def delete_task(self, id: int) -> bool:
        task = db.get_task(id)
        if task is None:
            return False
        db.tasks.remove(task)
        return True


schema = strawberry.Schema(query=Query, mutation=Mutation)
