from urllib.parse import unquote
from fastapi import Header, HTTPException


# имя пользователя приходит в заголовке X-Username (закодировано, т.к. кириллица)
def get_username(x_username: str | None = Header(default=None)):
    if x_username is None:
        raise HTTPException(status_code=401, detail="Не указано имя пользователя")
    username = unquote(x_username).strip()
    if username == "":
        raise HTTPException(status_code=401, detail="Не указано имя пользователя")
    return username[:30]
