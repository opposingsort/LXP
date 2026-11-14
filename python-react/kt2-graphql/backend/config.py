import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    app_title = os.getenv("APP_TITLE", "Task Manager API")
    app_description = os.getenv("APP_DESCRIPTION", "API для менеджера задач")
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")


settings = Settings()
