from pydantic_settings import BaseSettings
from typing import List
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings."""

    # API settings
    API_V1_PREFIX: str = "/api/v1"
    PROJECT_NAME: str = "SdmxView"
    VERSION: str = "1.0.0"
    DEBUG: bool = True

    # CORS settings
    BACKEND_CORS_ORIGINS: List[str] = ["http://localhost:3000", "http://localhost:8000"]

    # SDMX settings
    DEFAULT_PROVIDERS: List[str] = [
        "BIS",
        "ECB",
        "ESTAT",
        "ILO",
        "IMF",
        "OECD",
        "UNSD",
        "WB",
    ]
    FAST_SAVE: bool = False  # sets PRAGMA synchronous=OFF if backend is SQLite
    USE_CACHE: bool = True
    CACHE_EXPIRE_SECONDS: int = 60 * 30
    CACHE_BACKEND: str = "sqlite"

    # Rate limiting
    RATE_LIMIT_REQUESTS: int = 100
    RATE_LIMIT_PERIOD: int = 60  # seconds

    class Config:
        env_file = ".env"
        case_sensitive = True


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings."""
    return Settings()
