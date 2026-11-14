from fastapi import APIRouter, HTTPException

from models.task import Category, Task, TaskCreate, TaskOut

router = APIRouter(prefix="/tasks", tags=["tasks"])

tasks_db = [
    Task(
        id=1,
        title="Подготовить отчёт",
        description="Квартальный отчёт по проекту",
        category=Category(name="Работа", color="blue"),
        internal_note="согласовать с руководителем",
    ),
    Task(
        id=2,
        title="Купить продукты",
        description="Молоко, хлеб, яйца",
        category=Category(name="Дом", color="green"),
    ),
]


@router.get("", response_model=list[TaskOut])
def get_tasks():
    return tasks_db


@router.post("", response_model=TaskOut, status_code=201)
def create_task(data: TaskCreate):
    new_id = 1
    for t in tasks_db:
        if t.id >= new_id:
            new_id = t.id + 1
    task = Task(id=new_id, **data.model_dump())
    tasks_db.append(task)
    return task


@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: int):
    for t in tasks_db:
        if t.id == task_id:
            return t
    raise HTTPException(status_code=404, detail="Задача не найдена")
