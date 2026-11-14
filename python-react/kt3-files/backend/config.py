import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
    media_dir = os.getenv("MEDIA_DIR", "media")
    max_file_size = int(os.getenv("MAX_FILE_SIZE_MB", "5")) * 1024 * 1024
    thumbnail_size = int(os.getenv("THUMBNAIL_SIZE", "300"))


settings = Settings()
