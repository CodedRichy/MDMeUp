"""
MDMeUp — AI Repair Service

Uses LLM APIs to clean up, fix, and improve generated Markdown.
Never used for primary extraction — only for post-processing repair.

Provider priority: groq → openai → anthropic → no-op fallback
"""
from __future__ import annotations

import logging
from app.config import settings
from app.models.schemas import RepairInstruction

logger = logging.getLogger("mdmeup.repair")

# ─────────────────────────────────────────────
# Repair prompts
# ─────────────────────────────────────────────

SYSTEM_PROMPT = """You are an expert Markdown editor specializing in converting poorly-formatted academic
and technical documents into clean, well-structured Markdown.

Rules:
- Never add information not present in the original text.
- Never remove meaningful content.
- Preserve all headings, tables, equations, code blocks, and lists.
- Output ONLY the repaired Markdown — no explanations, no fences around the whole output.
- Use standard GitHub-flavored Markdown (GFM).
- Keep LaTeX equations wrapped in $ ... $ or $$ ... $$."""

REPAIR_INSTRUCTIONS: dict[RepairInstruction, str] = {
    RepairInstruction.FIX_FORMATTING: (
        "Fix all formatting issues in this Markdown: correct spacing, fix broken bold/italic markers, "
        "ensure proper heading levels, normalize list indentation, and fix any syntax errors."
    ),
    RepairInstruction.REPAIR_TABLES: (
        "Repair all Markdown tables: ensure they have proper pipe delimiters, "
        "correct alignment rows (---|---|---), and consistent column counts. "
        "If table data appears garbled, reconstruct it from context."
    ),
    RepairInstruction.IMPROVE_HIERARCHY: (
        "Improve the heading hierarchy of this Markdown: ensure there is exactly one H1, "
        "subheadings use H2/H3 appropriately, and the document outline is logical and consistent."
    ),
    RepairInstruction.CLEAN_MARKDOWN: (
        "Perform a full cleanup of this Markdown: fix formatting, normalize whitespace, "
        "remove OCR artifacts, fix broken words, ensure code blocks are fenced correctly, "
        "and make the output clean enough for direct use in Obsidian or Notion."
    ),
}


# ─────────────────────────────────────────────
# Groq repair (native SDK)
# ─────────────────────────────────────────────

async def _repair_groq(markdown: str, instruction_text: str) -> tuple[str, int]:
    """Repair using Groq's native async SDK."""
    try:
        from groq import AsyncGroq
    except ImportError:
        raise RuntimeError("groq package not installed. Run: pip install groq")

    client = AsyncGroq(api_key=settings.GROQ_API_KEY)
    response = await client.chat.completions.create(
        model=settings.AI_REPAIR_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"{instruction_text}\n\n---\n\n{markdown}",
            },
        ],
        temperature=0.15,
        max_tokens=8000,
    )
    text = response.choices[0].message.content or markdown
    tokens = response.usage.total_tokens if response.usage else 0
    return text, tokens


# ─────────────────────────────────────────────
# OpenAI repair
# ─────────────────────────────────────────────

async def _repair_openai(markdown: str, instruction_text: str) -> tuple[str, int]:
    """Repair using OpenAI's async SDK."""
    try:
        from openai import AsyncOpenAI
    except ImportError:
        raise RuntimeError("openai package not installed.")

    client = AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
    response = await client.chat.completions.create(
        model=settings.AI_REPAIR_MODEL,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": f"{instruction_text}\n\n---\n\n{markdown}",
            },
        ],
        temperature=0.15,
        max_tokens=8000,
    )
    text = response.choices[0].message.content or markdown
    tokens = response.usage.total_tokens if response.usage else 0
    return text, tokens


# ─────────────────────────────────────────────
# Anthropic repair
# ─────────────────────────────────────────────

async def _repair_anthropic(markdown: str, instruction_text: str) -> tuple[str, int]:
    """Repair using Anthropic's async SDK."""
    try:
        import anthropic
    except ImportError:
        raise RuntimeError("anthropic package not installed.")

    client = anthropic.AsyncAnthropic(api_key=settings.ANTHROPIC_API_KEY)
    message = await client.messages.create(
        model=settings.AI_REPAIR_MODEL,
        max_tokens=8000,
        system=SYSTEM_PROMPT,
        messages=[
            {
                "role": "user",
                "content": f"{instruction_text}\n\n---\n\n{markdown}",
            }
        ],
    )
    text = message.content[0].text if message.content else markdown
    tokens = message.usage.input_tokens + message.usage.output_tokens if message.usage else 0
    return text, tokens


# ─────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────

async def repair_markdown(
    markdown: str,
    instruction: RepairInstruction,
) -> tuple[str, int]:
    """
    Repair markdown using the configured AI provider.

    Provider resolution order:
      1. Explicit provider from AI_REPAIR_PROVIDER env var
      2. Auto-detect: groq → openai → anthropic (whichever key is set)
      3. No-op fallback with warning comment

    Returns:
        (repaired_markdown, tokens_used)
    """
    instruction_text = REPAIR_INSTRUCTIONS[instruction]
    provider = settings.AI_REPAIR_PROVIDER.lower()

    # Explicit provider routing
    if provider == "groq" and settings.GROQ_API_KEY:
        logger.info(f"Using Groq ({settings.AI_REPAIR_MODEL}) for repair: {instruction}")
        return await _repair_groq(markdown, instruction_text)

    if provider == "anthropic" and settings.ANTHROPIC_API_KEY:
        logger.info(f"Using Anthropic ({settings.AI_REPAIR_MODEL}) for repair: {instruction}")
        return await _repair_anthropic(markdown, instruction_text)

    if provider == "openai" and settings.OPENAI_API_KEY:
        logger.info(f"Using OpenAI ({settings.AI_REPAIR_MODEL}) for repair: {instruction}")
        return await _repair_openai(markdown, instruction_text)

    # Auto-detect fallback (in case provider doesn't match its key)
    if settings.GROQ_API_KEY:
        logger.info("Auto-detected Groq key — using Groq for repair.")
        return await _repair_groq(markdown, instruction_text)

    if settings.OPENAI_API_KEY:
        logger.info("Auto-detected OpenAI key — using OpenAI for repair.")
        return await _repair_openai(markdown, instruction_text)

    if settings.ANTHROPIC_API_KEY:
        logger.info("Auto-detected Anthropic key — using Anthropic for repair.")
        return await _repair_anthropic(markdown, instruction_text)

    # No API key available
    logger.warning("AI repair requested but no API key is configured.")
    warning = (
        f"<!-- AI Repair skipped: no API key configured (provider={settings.AI_REPAIR_PROVIDER}) -->\n\n"
    )
    return warning + markdown, 0
