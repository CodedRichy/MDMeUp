"""
AI Repair Router — POST /api/repair
"""
from fastapi import APIRouter, HTTPException
from app.models.schemas import RepairRequest, RepairResponse
from app.services.repair import repair_markdown

router = APIRouter()


@router.post("/repair", response_model=RepairResponse)
async def repair(request: RepairRequest):
    """
    Apply an AI repair pass to the supplied Markdown.
    """
    if not request.markdown.strip():
        raise HTTPException(400, "markdown field must not be empty.")

    try:
        repaired, tokens = await repair_markdown(request.markdown, request.instruction)
    except RuntimeError as e:
        raise HTTPException(503, f"AI Repair unavailable: {e}")
    except Exception as e:
        raise HTTPException(500, f"AI Repair failed: {e}")

    return RepairResponse(
        original_markdown=request.markdown,
        repaired_markdown=repaired,
        instruction=request.instruction,
        tokens_used=tokens,
    )
