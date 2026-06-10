"""
MDMeUp — Application Configuration (Pydantic Settings)
"""
from pydantic_settings import BaseSettings
from pydantic import field_validator
from typing import Literal


class Settings(BaseSettings):
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    DEBUG: bool = True

    # File upload limits
    MAX_FILE_SIZE_MB: int = 50
    ALLOWED_EXTENSIONS: str = "pdf,docx,doc"

    # AI repair
    OPENAI_API_KEY: str = ""
    ANTHROPIC_API_KEY: str = ""
    GROQ_API_KEY: str = ""
    AI_REPAIR_PROVIDER: Literal["openai", "anthropic", "groq"] = "groq"
    AI_REPAIR_MODEL: str = "llama-3.3-70b-versatile"

    # Engine feature flags
    ENABLE_MARKER: bool = False
    ENABLE_DOCLING: bool = False
    ENABLE_TESSERACT: bool = False

    # Storage
    UPLOAD_DIR: str = "./uploads"
    OUTPUT_DIR: str = "./outputs"

    @property
    def allowed_extensions_set(self) -> set[str]:
        return set(ext.strip().lower() for ext in self.ALLOWED_EXTENSIONS.split(","))

    @property
    def max_file_size_bytes(self) -> int:
        return self.MAX_FILE_SIZE_MB * 1024 * 1024

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
