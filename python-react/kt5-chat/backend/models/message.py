from datetime import datetime

from pydantic import BaseModel


class ChatMessage(BaseModel):
    type: str  # message / system / error
    username: str
    text: str
    timestamp: datetime
    # список участников, приходит в системных сообщениях
    users: list[str] | None = None
