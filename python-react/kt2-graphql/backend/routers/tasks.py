from fastapi import APIRouter, HTTPException

import db
from models.task import Task, TaskCreate, TaskOut

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[TaskOut])
def get_tasks():
    return db.tasks


@router.post("", response_model=TaskOut, status_code=201)
def create_task(data: TaskCreate):
    category = db.get_category(data.category_id)
    if category is None:
        raise HTTPException(status_code=400, detail="Категория не найдена")

    task = Task(
        id=db.next_task_id(),
        title=data.title,
        description=data.description,
        is_completed=data.is_completed,
        category=category,
        internal_note=data.internal_note,
    )
    db.tasks.append(task)
    return task


@router.get("/{task_id}", response_model=TaskOut)
def get_task(task_id: int):
    task = db.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return task
