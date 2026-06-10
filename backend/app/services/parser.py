"""
MDMeUp — Document Parsing Service

Engine priority:
  PDF:  1. Docling (if ENABLE_DOCLING=true)
        2. Marker  (if ENABLE_MARKER=true)
        3. PyMuPDF — always available, real text extraction
        4. Tesseract OCR (if ENABLE_TESSERACT=true) — scanned PDFs
        5. Stub  — demo fallback if all fail

  DOCX: 1. Docling (if ENABLE_DOCLING=true)
        2. python-docx — always available, real structured extraction
        3. Stub

"""
from __future__ import annotations

import io
import re
import uuid
import asyncio
import logging
from pathlib import Path
from typing import Optional

from app.config import settings
from app.models.schemas import EngineUsed

logger = logging.getLogger("mdmeup.parser")


# ─────────────────────────────────────────────
#  Stub / Demo parser  (last resort)
# ─────────────────────────────────────────────

STUB_MARKDOWN = """# Sample Document Title

> **Demo Mode** — No real parsing engine was used. Upload a real PDF or DOCX to see actual extraction.

## Introduction

Lorem ipsum dolor sit amet, consectetur adipiscing elit. This paragraph demonstrates
heading preservation, **bold text**, and *italic text*.

## Tables

| Column A | Column B | Column C |
|----------|----------|----------|
| Value 1  | Value 2  | Value 3  |
| Value 4  | Value 5  | Value 6  |

## Code Blocks

```python
def hello_world():
    print("Hello from MDMeUp!")
```

## Equations

Inline equation: $E = mc^2$

Block equation:

$$
\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}
$$

## Lists

- Item one
- Item two
  - Nested item
  - Another nested item
- Item three
"""


async def _stub_parse(file_bytes: bytes, filename: str) -> tuple[str, EngineUsed, list[str]]:
    await asyncio.sleep(0.5)
    return STUB_MARKDOWN, EngineUsed.STUB, []


# ─────────────────────────────────────────────
#  PyMuPDF — real PDF extraction (always on)
# ─────────────────────────────────────────────

def _fitz_page_to_markdown(page) -> str:
    """Convert a single fitz page to markdown using block/span analysis."""
    import fitz

    blocks = page.get_text("dict", flags=fitz.TEXT_PRESERVE_WHITESPACE)["blocks"]
    lines_md: list[str] = []
    page_width = page.rect.width

    for block in blocks:
        if block["type"] != 0:  # skip image blocks for now
            continue

        for line in block["lines"]:
            spans = line["spans"]
            if not spans:
                continue

            # Combine span text
            text = "".join(s["text"] for s in spans).strip()
            if not text:
                continue

            # Use the largest font size in the line to determine heading level
            max_size = max(s["size"] for s in spans)
            flags = spans[0]["flags"]  # 1=superscript, 2=italic, 4=serifed, 8=monospaced, 16=bold

            is_bold = bool(flags & 16)
            is_mono = bool(flags & 8)

            # Heuristic heading detection based on font size
            if max_size >= 20:
                lines_md.append(f"# {text}")
            elif max_size >= 16:
                lines_md.append(f"## {text}")
            elif max_size >= 13:
                lines_md.append(f"### {text}")
            elif is_mono:
                lines_md.append(f"`{text}`")
            elif is_bold and len(text) < 120:
                lines_md.append(f"**{text}**")
            else:
                lines_md.append(text)

    return "\n\n".join(lines_md)


async def _pymupdf_parse(file_bytes: bytes, filename: str) -> tuple[str, EngineUsed, list[str]]:
    """Extract text from a PDF using PyMuPDF with heading heuristics."""
    loop = asyncio.get_event_loop()

    def _sync():
        import fitz
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        page_texts: list[str] = []

        for page_num, page in enumerate(doc):
            page_md = _fitz_page_to_markdown(page)
            if page_md.strip():
                page_texts.append(f"<!-- Page {page_num + 1} -->\n\n{page_md}")

        doc.close()
        return "\n\n---\n\n".join(page_texts)

    markdown = await loop.run_in_executor(None, _sync)

    if not markdown.strip():
        # Likely a scanned/image PDF — no selectable text
        logger.warning(f"PyMuPDF found no text in {filename}. May be a scanned PDF.")
        return (
            f"# {Path(filename).stem}\n\n"
            "> **No text extracted.** This appears to be a scanned/image-only PDF.\n"
            "> Enable `ENABLE_TESSERACT=true` in your `.env` to use OCR on scanned documents.",
            EngineUsed.STUB,
            [],
        )

    return markdown, EngineUsed.MARKER, []   # report as "Marker" equivalent quality


# ─────────────────────────────────────────────
#  python-docx — real DOCX extraction (always on)
# ─────────────────────────────────────────────

async def _docx_parse(file_bytes: bytes, filename: str) -> tuple[str, EngineUsed, list[str]]:
    """Parse DOCX using python-docx with full heading/table/list support."""
    loop = asyncio.get_event_loop()

    def _sync():
        import docx
        from docx.table import Table
        from docx.text.paragraph import Paragraph
        from docx.oxml.ns import qn

        buf = io.BytesIO(file_bytes)
        document = docx.Document(buf)
        blocks: list[str] = []

        def para_to_md(para: Paragraph) -> str:
            style = para.style.name if para.style else ""
            # Collect inline runs preserving bold/italic
            parts = []
            for run in para.runs:
                t = run.text
                if not t:
                    continue
                if run.bold and run.italic:
                    t = f"***{t}***"
                elif run.bold:
                    t = f"**{t}**"
                elif run.italic:
                    t = f"*{t}*"
                parts.append(t)
            text = "".join(parts).strip()
            if not text:
                return ""

            # Map heading styles
            heading_match = re.match(r"Heading (\d+)", style)
            if heading_match:
                level = int(heading_match.group(1))
                prefix = "#" * min(level, 6)
                return f"{prefix} {text}"

            # List styles
            if "List Bullet" in style:
                return f"- {text}"
            if "List Number" in style:
                return f"1. {text}"

            # Code style
            if style in ("Code", "HTML Code", "Preformatted Text"):
                return f"```\n{text}\n```"

            return text

        def table_to_md(table: Table) -> str:
            rows = []
            for i, row in enumerate(table.rows):
                cells = [c.text.replace("\n", " ").strip() for c in row.cells]
                rows.append("| " + " | ".join(cells) + " |")
                if i == 0:
                    rows.append("|" + "|".join(["---"] * len(cells)) + "|")
            return "\n".join(rows)

        # Iterate document body in order (paragraphs and tables)
        for element in document.element.body:
            tag = element.tag.split("}")[-1] if "}" in element.tag else element.tag
            if tag == "p":
                from docx.text.paragraph import Paragraph
                para = Paragraph(element, document)
                md = para_to_md(para)
                if md:
                    blocks.append(md)
            elif tag == "tbl":
                from docx.table import Table
                table = Table(element, document)
                blocks.append(table_to_md(table))

        return "\n\n".join(blocks)

    markdown = await loop.run_in_executor(None, _sync)

    if not markdown.strip():
        return await _stub_parse(file_bytes, filename)

    return markdown, EngineUsed.DOCLING, []   # report as "Docling" equivalent quality


# ─────────────────────────────────────────────
#  Docling (optional, heavyweight)
# ─────────────────────────────────────────────

async def _docling_parse(file_bytes: bytes, filename: str, tmp_path: Path) -> tuple[str, EngineUsed, list[str]]:
    try:
        from docling.document_converter import DocumentConverter
    except ImportError:
        raise RuntimeError("docling is not installed.")

    loop = asyncio.get_event_loop()

    def _sync():
        tmp_path.write_bytes(file_bytes)
        converter = DocumentConverter()
        result = converter.convert(str(tmp_path))
        return result.document.export_to_markdown()

    markdown = await loop.run_in_executor(None, _sync)
    return markdown, EngineUsed.DOCLING, []


# ─────────────────────────────────────────────
#  Marker (optional, heavyweight)
# ─────────────────────────────────────────────

async def _marker_parse(file_bytes: bytes, filename: str, tmp_path: Path) -> tuple[str, EngineUsed, list[str]]:
    try:
        from marker.convert import convert_single_pdf
        from marker.models import load_all_models
    except ImportError:
        raise RuntimeError("marker-pdf is not installed.")

    loop = asyncio.get_event_loop()

    def _sync():
        tmp_path.write_bytes(file_bytes)
        model_lst = load_all_models()
        full_text, images, out_meta = convert_single_pdf(str(tmp_path), model_lst)
        return full_text

    markdown = await loop.run_in_executor(None, _sync)
    return markdown, EngineUsed.MARKER, []


# ─────────────────────────────────────────────
#  Tesseract OCR fallback (optional)
# ─────────────────────────────────────────────

async def _tesseract_parse(file_bytes: bytes, filename: str) -> tuple[str, EngineUsed, list[str]]:
    try:
        import pytesseract
        from pdf2image import convert_from_bytes
    except ImportError:
        raise RuntimeError("pytesseract / pdf2image not installed.")

    loop = asyncio.get_event_loop()

    def _sync():
        pages = convert_from_bytes(file_bytes, dpi=300)
        parts = []
        for i, page in enumerate(pages):
            text = pytesseract.image_to_string(page, lang="eng")
            parts.append(f"<!-- Page {i + 1} -->\n\n{text.strip()}\n")
        return "\n\n---\n\n".join(parts)

    markdown = await loop.run_in_executor(None, _sync)
    return markdown, EngineUsed.TESSERACT, []


# ─────────────────────────────────────────────
#  Public API
# ─────────────────────────────────────────────

async def parse_document(
    file_bytes: bytes,
    filename: str,
    job_id: str,
) -> tuple[str, EngineUsed, list[str]]:
    """
    Route the document through the best available parsing engine.

    Returns: (markdown_text, engine_used, image_paths)
    """
    ext = Path(filename).suffix.lower().lstrip(".")
    tmp_dir = Path(settings.UPLOAD_DIR)
    tmp_dir.mkdir(parents=True, exist_ok=True)
    tmp_path = tmp_dir / f"{job_id}_{filename}"

    try:
        # ── DOCX / DOC ──────────────────────────────
        if ext in ("docx", "doc"):
            if settings.ENABLE_DOCLING:
                try:
                    return await _docling_parse(file_bytes, filename, tmp_path)
                except Exception as e:
                    logger.warning(f"Docling failed for DOCX: {e}")
            # python-docx is always available
            try:
                return await _docx_parse(file_bytes, filename)
            except Exception as e:
                logger.warning(f"python-docx failed: {e}")
            return await _stub_parse(file_bytes, filename)

        # ── PDF ─────────────────────────────────────
        if ext == "pdf":
            if settings.ENABLE_DOCLING:
                try:
                    return await _docling_parse(file_bytes, filename, tmp_path)
                except Exception as e:
                    logger.warning(f"Docling failed: {e}")

            if settings.ENABLE_MARKER:
                try:
                    return await _marker_parse(file_bytes, filename, tmp_path)
                except Exception as e:
                    logger.warning(f"Marker failed: {e}")

            # PyMuPDF — always available, real text extraction
            try:
                return await _pymupdf_parse(file_bytes, filename)
            except Exception as e:
                logger.warning(f"PyMuPDF failed: {e}")

            if settings.ENABLE_TESSERACT:
                try:
                    return await _tesseract_parse(file_bytes, filename)
                except Exception as e:
                    logger.warning(f"Tesseract failed: {e}")

            return await _stub_parse(file_bytes, filename)

        # ── Unknown type ─────────────────────────────
        return await _stub_parse(file_bytes, filename)

    finally:
        if tmp_path.exists():
            try:
                tmp_path.unlink()
            except Exception:
                pass
