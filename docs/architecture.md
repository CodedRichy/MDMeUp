# Architecture: MDMeUp

## 1. System Components

```mermaid
graph TD
    A[Next.js Client] -->|Upload File / Edit MD| B[FastAPI Backend]
    B -->|Route to Parser| C[Engine Routing]
    C -->|PDF/DOCX| D[Docling Parser]
    C -->|Fallback Scanned PDF| E[Tesseract OCR]
    C -->|Highly Styled Layouts| F[Marker Parser]
    D & E & F -->|Draft Markdown| G[AI Repair Layer]
    G -->|Claude / OpenAI API| H[Final Markdown]
    H -->|Return to Client| A
```

## 2. API Design (Typed Interfaces)
- **POST `/api/upload`**: Accepts files, validates format and size, returns an upload ID.
- **GET `/api/status/{upload_id}`**: Retrieves parsing status, progress percentage, and engine used.
- **POST `/api/repair`**: Accepts markdown snippet and repair instruction (e.g. "fix tables"), returns repaired markdown.
- **GET `/api/download/{upload_id}?format=md|zip`**: Exports final markdown or markdown + extracted media assets.

## 3. Parsing Frameworks
- **Docling**: Primary extraction for complex tabular layout and high structure fidelity.
- **Marker**: Secondary/primary engine for layout preservation and mathematical equation rendering.
- **Tesseract OCR**: Fallback for image-only or scanned PDFs.
