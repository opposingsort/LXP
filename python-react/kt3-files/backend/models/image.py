from pydantic import BaseModel


class ImageOut(BaseModel):
    id: str
    filename: str
    width: int
    height: int
    original_url: str
    thumbnail_url: str
