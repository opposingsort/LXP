class ConnectionManager:
    def __init__(self):
        # имя -> список сокетов (у одного человека может быть открыто несколько вкладок)
        self.connections = {}

    async def connect(self, username, websocket):
        await websocket.accept()
        if username not in self.connections:
            self.connections[username] = []
        self.connections[username].append(websocket)

    def disconnect(self, username, websocket):
        if username not in self.connections:
            return
        if websocket in self.connections[username]:
            self.connections[username].remove(websocket)
        if len(self.connections[username]) == 0:
            del self.connections[username]

    def online(self):
        return sorted(self.connections.keys())

    async def broadcast(self, message):
        for sockets in list(self.connections.values()):
            for ws in list(sockets):
                await ws.send_json(message)

    # личное сообщение одному пользователю (во все его вкладки)
    async def send_to(self, username, message):
        for ws in list(self.connections.get(username, [])):
            await ws.send_json(message)


manager = ConnectionManager()
