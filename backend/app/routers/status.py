"""
Status Router — GET /api/status/{job_id}
"""
from fastapi import APIRouter, HTTPException
from app.models.schemas import StatusResponse, ConversionJob
from app.services import job_store

router = APIRouter()


@router.get("/status/{job_id}", response_model=StatusResponse)
async def get_status(job_id: str):
    """Poll the status and progress of a conversion job."""
    job = await job_store.get_job(job_id)
    if not job:
        raise HTTPException(404, f"Job {job_id} not found.")
    return StatusResponse(
        job_id=job.job_id,
        status=job.status,
        progress=job.progress,
        engine_used=job.engine_used,
        error=job.error,
    )


@router.get("/jobs/{job_id}", response_model=ConversionJob)
async def get_job(job_id: str):
    """Get full details for a conversion job including the generated markdown."""
    job = await job_store.get_job(job_id)
    if not job:
        raise HTTPException(404, f"Job {job_id} not found.")
    return job
