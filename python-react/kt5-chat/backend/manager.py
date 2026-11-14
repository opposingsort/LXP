from datetime import datetime, timezone

from models.message import ChatMessage


def make_message(type, username, text, users=None):
    return ChatMessage(
        type=type,
        username=username,
        text=text,
        timestamp=datetime.now(timezone.utc),
        users=users,
    )


class ConnectionManager:
    def __init__(self):
        # имя -> websocket
        self.connections = {}

    def usernames(self):
        return list(self.connections.keys())

    def connect(self, username, websocket):
        self.connections[username] = websocket

    def disconnect(self, username):
        if username in self.connections:
            del self.connections[username]

    async def broadcast(self, message):
        data = message.model_dump(mode="json")
        # копия списка, пока рассылаем кто-то может отключиться
        for ws in list(self.connections.values()):
            await ws.send_json(data)

    async def system(self, text):
        await self.broadcast(make_message("system", "system", text, self.usernames()))


manager = ConnectionManager()
