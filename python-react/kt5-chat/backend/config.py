import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")


settings = Settings()
