from fastapi.encoders import jsonable_encoder

import db
from config import settings
from models.comment import Activity
from services.manager import manager


# событие всем подключенным
async def publish(data):
    # jsonable_encoder переводит pydantic модели и даты в обычный json
    await manager.broadcast(jsonable_encoder(data))


async def log_activity(text):
    item = Activity(id=db.next_activity_id(), text=text)
    db.activity.append(item)
    # храним только последние N событий
    if len(db.activity) > settings.activity_limit:
        db.activity.pop(0)
    await publish({"type": "activity", "activity": item})


async def notify(username, text):
    await manager.send_to(username, {"type": "notification", "text": text})


async def publish_presence():
    await publish({"type": "presence", "users": manager.online()})
