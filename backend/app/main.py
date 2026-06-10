"""
MDMeUp Backend — FastAPI Application Entry Point
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from app.config import settings
from app.routers import upload, convert, repair, export, status


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize app on startup, clean up on shutdown."""
    # Ensure output directories exist
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    os.makedirs(settings.OUTPUT_DIR, exist_ok=True)
    yield


app = FastAPI(
    title="MDMeUp API",
    description="Convert PDFs and DOCX files into beautiful, clean Markdown.",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS — allow Next.js frontend in dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://mdmeup.app",  # update with your production domain
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(upload.router,  prefix="/api", tags=["Upload"])
app.include_router(convert.router, prefix="/api", tags=["Convert"])
app.include_router(repair.router,  prefix="/api", tags=["AI Repair"])
app.include_router(export.router,  prefix="/api", tags=["Export"])
app.include_router(status.router,  prefix="/api", tags=["Status"])


@app.get("/", tags=["Health"])
async def root():
    return {"status": "ok", "message": "MDMeUp API is running."}


@app.get("/health", tags=["Health"])
async def health():
    return {
        "status": "healthy",
        "engines": {
            "marker": settings.ENABLE_MARKER,
            "docling": settings.ENABLE_DOCLING,
            "tesseract": settings.ENABLE_TESSERACT,
        },
        "ai_repair": {
            "provider": settings.AI_REPAIR_PROVIDER,
            "enabled": bool(settings.OPENAI_API_KEY or settings.ANTHROPIC_API_KEY),
        },
    }
