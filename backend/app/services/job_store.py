"""
MDMeUp — In-Memory Job Store
Provides a simple dict-backed store for conversion jobs.
In production, replace with Redis or a database.
"""
from typing import Optional
from app.models.schemas import ConversionJob, ConversionStatus
from datetime import datetime
import asyncio


# Global in-memory store — keyed by job_id
_jobs: dict[str, ConversionJob] = {}
_lock = asyncio.Lock()


async def create_job(job: ConversionJob) -> ConversionJob:
    async with _lock:
        _jobs[job.job_id] = job
    return job


async def get_job(job_id: str) -> Optional[ConversionJob]:
    return _jobs.get(job_id)


async def update_job(job_id: str, **kwargs) -> Optional[ConversionJob]:
    async with _lock:
        job = _jobs.get(job_id)
        if not job:
            return None
        updated = job.model_copy(update=kwargs)
        if kwargs.get("status") in (
            ConversionStatus.COMPLETED,
            ConversionStatus.FAILED,
        ) and not updated.completed_at:
            updated = updated.model_copy(update={"completed_at": datetime.utcnow()})
        _jobs[job_id] = updated
    return updated


async def list_jobs(limit: int = 20) -> list[ConversionJob]:
    """Return the most recently created jobs, newest first."""
    jobs = sorted(_jobs.values(), key=lambda j: j.created_at, reverse=True)
    return jobs[:limit]
