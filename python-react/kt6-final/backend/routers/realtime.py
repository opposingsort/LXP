from fastapi import APIRouter, WebSocket, WebSocketDisconnect

import db
from models.comment import Activity
from services.events import log_activity, publish_presence
from services.manager import manager

router = APIRouter(tags=["realtime"])


@router.get("/activity", response_model=list[Activity])
def get_activity():
    return list(reversed(db.activity))


@router.get("/users/online", response_model=list[str])
def get_online_users():
    return manager.online()


@router.websocket("/ws/{username}")
async def websocket_endpoint(websocket: WebSocket, username: str):
    username = username.strip()[:30]
    first_tab = username not in manager.connections

    await manager.connect(username, websocket)
    await publish_presence()
    # TODO: Сделай "онлайн" в ленте только при первой вкладке
    if first_tab:
        await log_activity(username + " теперь онлайн")

    try:
        while True:
            # от клиента ничего не ждем, просто держим соединение
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(username, websocket)
        await publish_presence()
        if username not in manager.connections:
            await log_activity(username + " теперь офлайн")
