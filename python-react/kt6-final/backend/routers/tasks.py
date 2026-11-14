from fastapi import APIRouter, Depends, HTTPException

import db
from dependencies import get_username
from models.comment import Comment, CommentCreate
from models.task import Task, TaskCreate, TaskUpdate
from services.events import log_activity, notify, publish

router = APIRouter(prefix="/tasks", tags=["tasks"])

status_names = {"todo": "К выполнению", "in_progress": "В работе", "done": "Готово"}


def find_task(task_id):
    task = db.get_task(task_id)
    if task is None:
        raise HTTPException(status_code=404, detail="Задача не найдена")
    return task


@router.get("", response_model=list[Task])
def get_tasks():
    return db.get_tasks()


@router.get("/{task_id}", response_model=Task)
def get_task(task_id: int):
    return find_task(task_id)


@router.post("", response_model=Task, status_code=201)
async def create_task(data: TaskCreate, username: str = Depends(get_username)):
    task = db.add_task(data.title, data.description, username, data.assignee)

    await publish({"type": "task_created", "task": task})
    await log_activity(username + " создаёт задачу '" + task.title + "'")
    if task.assignee and task.assignee != username:
        await notify(task.assignee, "Вам назначена задача '" + task.title + "' (от " + username + ")")
    return task


@router.patch("/{task_id}", response_model=Task)
async def update_task(task_id: int, data: TaskUpdate, username: str = Depends(get_username)):
    task = find_task(task_id)

    if data.status is not None and data.status != task.status:
        task.status = data.status
        await log_activity(username + ": '" + task.title + "' теперь в статусе " + status_names[task.status])

    # TODO: Сделай смену исполнителя, только если поле есть в запросе
    if "assignee" in data.model_fields_set and data.assignee != task.assignee:
        task.assignee = data.assignee or None
        if task.assignee:
            await log_activity(username + " назначает '" + task.title + "' на " + task.assignee)
            if task.assignee != username:
                await notify(task.assignee, "Вам назначена задача '" + task.title + "' (от " + username + ")")

    db.save_task(task)
    await publish({"type": "task_updated", "task": task})
    return task


@router.delete("/{task_id}", status_code=204)
async def delete_task(task_id: int, username: str = Depends(get_username)):
    task = find_task(task_id)
    db.delete_task(task_id)

    await publish({"type": "task_deleted", "task_id": task_id})
    await log_activity(username + " удаляет задачу '" + task.title + "'")


@router.get("/{task_id}/comments", response_model=list[Comment])
def get_comments(task_id: int):
    find_task(task_id)
    return db.get_comments(task_id)


@router.post("/{task_id}/comments", response_model=Comment, status_code=201)
async def add_comment(task_id: int, data: CommentCreate, username: str = Depends(get_username)):
    task = find_task(task_id)
    comment = db.add_comment(task_id, username, data.text)

    await publish({"type": "comment_added", "comment": comment})

    # уведомляем автора и исполнителя, но не самого комментатора
    people = []
    for p in [task.author, task.assignee]:
        if p and p != username and p not in people:
            people.append(p)
    for p in people:
        await notify(p, "Новый комментарий к '" + task.title + "' от " + username)
    return comment
