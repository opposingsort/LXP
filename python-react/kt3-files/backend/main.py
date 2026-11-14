import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

import uvicorn
from config import settings
from routers import images

# папки для картинок, если их еще нет
os.makedirs(os.path.join(settings.media_dir, "originals"), exist_ok=True)
os.makedirs(os.path.join(settings.media_dir, "thumbnails"), exist_ok=True)

app = FastAPI(title="Image Upload API", description="Загрузка изображений и миниатюры")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(images.router)
app.mount("/media", StaticFiles(directory=settings.media_dir), name="media")


if __name__ == "__main__":
    uvicorn.run(app, port=8000)
