"""
Upload Router — POST /api/upload
Accepts PDF/DOCX files, validates them, creates a conversion job, and kicks off async parsing.
"""
from __future__ import annotations

import uuid
import asyncio
import logging
from fastapi import APIRouter, UploadFile, File, HTTPException, BackgroundTasks
from typing import Annotated

from app.config import settings
from app.models.schemas import ConversionJob, ConversionStatus, UploadResponse
from app.services import job_store, parser

logger = logging.getLogger("mdmeup.upload")
router = APIRouter()


async def _run_conversion(job_id: str, file_bytes: bytes, filename: str):
    """Background task that drives the parsing pipeline."""
    try:
        await job_store.update_job(job_id, status=ConversionStatus.PROCESSING, progress=10)
        markdown, engine, images = await parser.parse_document(file_bytes, filename, job_id)
        await job_store.update_job(
            job_id,
            status=ConversionStatus.COMPLETED,
            progress=100,
            markdown=markdown,
            engine_used=engine,
            images=images,
        )
        logger.info(f"Job {job_id} completed with engine={engine.value}")
    except Exception as e:
        logger.error(f"Job {job_id} failed: {e}", exc_info=True)
        await job_store.update_job(
            job_id,
            status=ConversionStatus.FAILED,
            progress=0,
            error=str(e),
        )


@router.post("/upload", response_model=UploadResponse)
async def upload_file(
    background_tasks: BackgroundTasks,
    file: Annotated[UploadFile, File(description="PDF or DOCX file to convert")],
):
    """
    Upload a document for conversion.
    Returns a job_id for polling status.
    """
    # Validate extension
    if not file.filename:
        raise HTTPException(400, "No filename provided.")

    ext = file.filename.rsplit(".", 1)[-1].lower()
    if ext not in settings.allowed_extensions_set:
        raise HTTPException(
            400,
            f"Unsupported file type: .{ext}. Allowed: {', '.join(settings.allowed_extensions_set)}",
        )

    # Read and size-check
    file_bytes = await file.read()
    if len(file_bytes) > settings.max_file_size_bytes:
        raise HTTPException(
            413,
            f"File too large. Maximum size is {settings.MAX_FILE_SIZE_MB} MB.",
        )
    if len(file_bytes) == 0:
        raise HTTPException(400, "Uploaded file is empty.")

    # Create the job
    job_id = str(uuid.uuid4())
    job = ConversionJob(
        job_id=job_id,
        filename=file.filename,
        size_bytes=len(file_bytes),
        status=ConversionStatus.PENDING,
    )
    await job_store.create_job(job)

    # Kick off background conversion
    background_tasks.add_task(_run_conversion, job_id, file_bytes, file.filename)

    return UploadResponse(
        job_id=job_id,
        filename=file.filename,
        size_bytes=len(file_bytes),
        status=ConversionStatus.PENDING,
    )


@router.get("/jobs", response_model=list[ConversionJob])
async def list_jobs(limit: int = 20):
    """List recent conversion jobs."""
    return await job_store.list_jobs(limit=limit)
