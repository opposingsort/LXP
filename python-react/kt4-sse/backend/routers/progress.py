import asyncio
import json
from fastapi import APIRouter, Request
from sse_starlette.sse import EventSourceResponse
from config import settings

router = APIRouter(prefix="/progress", tags=["progress"])

steps = ["Чтение файла", "Проверка данных", "Обработка", "Сохранение", "Отправка отчёта"]


# TODO: Сделай именованные события progress и complete
async def generate(request: Request, fail: bool):
    for i in range(len(steps)):
        # клиент закрыл вкладку - дальше не шлем
        if await request.is_disconnected():
            return

        await asyncio.sleep(settings.step_delay)

        # для проверки ошибки обрываем на середине
        if fail and i == 2:
            return

        data = {"percent": (i + 1) * 20, "step": steps[i]}
        yield {"event": "progress", "data": json.dumps(data, ensure_ascii=False)}

    data = {"percent": 100, "message": "Задача выполнена"}
    yield {"event": "complete", "data": json.dumps(data, ensure_ascii=False)}


@router.get("")
async def progress(request: Request, fail: bool = False):
    return EventSourceResponse(generate(request, fail))
