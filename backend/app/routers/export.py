"""
Export Router — GET /api/download/{job_id}
"""
from __future__ import annotations
import io
import zipfile
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import Response, StreamingResponse
from app.models.schemas import ConversionStatus
from app.services import job_store

router = APIRouter()


@router.get("/download/{job_id}")
async def download(
    job_id: str,
    format: str = Query("md", pattern="^(md|zip)$"),
):
    """Download the converted Markdown or a ZIP with assets."""
    job = await job_store.get_job(job_id)
    if not job:
        raise HTTPException(404, f"Job {job_id} not found.")
    if job.status != ConversionStatus.COMPLETED:
        raise HTTPException(400, f"Job is not completed (status={job.status.value}).")
    if not job.markdown:
        raise HTTPException(404, "No markdown output available for this job.")

    safe_name = job.filename.rsplit(".", 1)[0] or "document"

    if format == "md":
        return Response(
            content=job.markdown.encode("utf-8"),
            media_type="text/markdown; charset=utf-8",
            headers={"Content-Disposition": f'attachment; filename="{safe_name}.md"'},
        )

    # ZIP: bundle markdown + placeholder for images
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, "w", zipfile.ZIP_DEFLATED) as zf:
        zf.writestr(f"{safe_name}.md", job.markdown.encode("utf-8"))
        # In production: add actual image files from job.images
        zf.writestr(
            "README.txt",
            "This archive was created by MDMeUp.\n"
            f"Source file: {job.filename}\n"
            f"Engine used: {job.engine_used.value if job.engine_used else 'unknown'}\n",
        )
    zip_buffer.seek(0)

    return StreamingResponse(
        zip_buffer,
        media_type="application/zip",
        headers={"Content-Disposition": f'attachment; filename="{safe_name}.zip"'},
    )
