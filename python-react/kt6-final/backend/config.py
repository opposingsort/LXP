import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    app_title = os.getenv("APP_TITLE", "Team Board API")
    # можно несколько адресов через запятую
    frontend_urls = os.getenv("FRONTEND_URLS", "http://localhost:5173").split(",")
    activity_limit = int(os.getenv("ACTIVITY_LIMIT", "50"))
    db_file = os.getenv("DB_FILE", "board.db")


settings = Settings()
