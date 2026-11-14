from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from config import settings
from routers import realtime, tasks
import db

db.init_db()

app = FastAPI(title=settings.app_title, description="Доска задач команды с обновлениями в реальном времени")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.frontend_urls,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(tasks.router)
app.include_router(realtime.router)


if __name__ == "__main__":
    uvicorn.run(app, port=8000)
