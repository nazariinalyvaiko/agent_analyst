import os 
from typing import Optional

class Settings:
    TITLE_OF_APP: str = 'agent_analyst' 
    APP_VERSION: str = '1.0.0'
    GEMINI_API: Optional[str] = os.getenv("GEMINI_API", None)
    DATABASE_URL : str = os.getenv("DATABASE_URL", "sqlite:///./sql_app.db")
    REDIS_URL : str = os.getenv("REDIS_URL", None)
    JWT_SECRET_KEY: str = os.getenv("JWT_SECRET_KEY", "change-me")
    JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "30"))

settings = Settings()
setting = settings