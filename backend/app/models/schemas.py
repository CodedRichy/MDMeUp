"""
MDMeUp — Pydantic Data Models
"""
from pydantic import BaseModel, Field
from typing import Literal, Optional
from enum import Enum
import uuid
from datetime import datetime


class ConversionStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class EngineUsed(str, Enum):
    DOCLING = "docling"
    MARKER = "marker"
    TESSERACT = "tesseract"
    PYMUPDF = "pymupdf"
    PYTHON_DOCX = "python-docx"
    STUB = "stub"  # legacy value, no longer produced


class UploadResponse(BaseModel):
    job_id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    filename: str
    size_bytes: int
    status: ConversionStatus = ConversionStatus.PENDING
    message: str = "File accepted. Processing will begin shortly."


class ConversionJob(BaseModel):
    job_id: str
    filename: str
    size_bytes: int
    status: ConversionStatus
    engine_used: Optional[EngineUsed] = None
    progress: int = Field(default=0, ge=0, le=100)
    markdown: Optional[str] = None
    images: list[str] = []
    error: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None


class StatusResponse(BaseModel):
    job_id: str
    status: ConversionStatus
    progress: int
    engine_used: Optional[EngineUsed] = None
    error: Optional[str] = None


class RepairInstruction(str, Enum):
    FIX_FORMATTING = "fix_formatting"
    REPAIR_TABLES = "repair_tables"
    IMPROVE_HIERARCHY = "improve_hierarchy"
    CLEAN_MARKDOWN = "clean_markdown"


class RepairRequest(BaseModel):
    job_id: Optional[str] = None
    markdown: str
    instruction: RepairInstruction
    context: Optional[str] = None   # optional context about the original doc type


class RepairResponse(BaseModel):
    original_markdown: str
    repaired_markdown: str
    instruction: RepairInstruction
    tokens_used: Optional[int] = None


class ExportFormat(str, Enum):
    MARKDOWN = "md"
    ZIP = "zip"
