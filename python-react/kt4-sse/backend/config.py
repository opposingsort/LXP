import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
    # пауза между шагами в секундах
    step_delay = float(os.getenv("STEP_DELAY", "1"))


settings = Settings()
