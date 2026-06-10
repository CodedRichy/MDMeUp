# Project Memory: MDMeUp

## 1. Project Overview
MDMeUp is a PDF/DOCX to beautiful Markdown converter web app. Its goal is "Beautiful Markdown from messy documents" (not just raw OCR). It preserves headings, tables, equations, images, lists, and code blocks, minimizing manual cleanup.

## 2. Tech Stack Decisions
- **Frontend:** Next.js (App Router), TypeScript, TailwindCSS, shadcn/ui.
- **Backend:** Python (FastAPI), Async workers.
- **Parsing Engine:** Docling & Marker.
- **OCR:** Tesseract fallback.
- **AI Repair Layer:** LLM APIs (OpenAI/Claude compatible) for table/hierarchy repair, styling fixes.

## 3. Directory Structure
- `/frontend` - Next.js React frontend
- `/backend` - Python FastAPI backend
- `/docs` - System documentation (Memory, Architecture, Tasks, Dev Log)

## 4. Key Architectural Decisions
- Backend runs FastAPI with asynchronous task processing.
- Frontend talks to FastAPI backend via typed API endpoints.
- Side-by-side UI layout: Left has PDF viewer, right has interactive markdown editor.
