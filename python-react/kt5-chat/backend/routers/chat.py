from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from manager import make_message, manager

router = APIRouter(tags=["chat"])


@router.get("/users")
def get_users():
    return manager.usernames()


@router.websocket("/ws/{username}")
async def chat(websocket: WebSocket, username: str):
    await websocket.accept()
    username = username.strip()[:30]

    # TODO: Сделай проверку занятого имени
    if username == "" or username in manager.connections:
        error = make_message("error", "system", "Это имя уже занято или пустое")
        await websocket.send_json(error.model_dump(mode="json"))
        await websocket.close(code=4001)
        return

    manager.connect(username, websocket)
    await manager.system(username + " теперь в чате")

    try:
        while True:
            data = await websocket.receive_json()
            text = str(data.get("text", "")).strip()
            if text:
                await manager.broadcast(make_message("message", username, text[:1000]))
    except WebSocketDisconnect:
        manager.disconnect(username)
        await manager.system(username + " больше не в чате")
