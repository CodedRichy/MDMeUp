# MDMeUp

Turn a PDF or DOCX into clean Markdown in your browser, then fix what the extractor got wrong.

Extraction tools hand you a draft. Headings come out flat, tables lose a column, scanned pages come out empty. MDMeUp extracts the draft, shows it next to your source, and lets you run a repair pass with AI.

## How to use it

1. Drop in a PDF or DOCX, up to 50 MB.
2. Watch the conversion. The page shows progress and which engine did the work.
3. Edit the Markdown in the side-by-side editor.
4. Pick a repair if something looks off.
5. Download the `.md` file.

## Repairs

| Repair | What it fixes |
|---|---|
| Fix formatting | Spacing, broken bold and italic, list indentation, syntax errors |
| Repair tables | Missing pipes, alignment rows, uneven column counts |
| Improve hierarchy | One H1, sensible H2 and H3 levels |
| Clean Markdown | All of the above, plus OCR junk and broken words, ready for Obsidian or Notion |

Repairs never add information and never remove content. They fix structure and wording damage from extraction. Read the result before you trust it.

## What it handles

- PDFs with selectable text. Headings are detected from font size.
- DOCX files, including headings, lists, tables, bold and italic.
- Scanned PDFs, through OCR, when OCR is enabled on the server.

## What it does not do

- Math, multi-column reading order and repeated page headers are not handled yet.
- Scanned PDFs fail when OCR is off. You get an error.
- Files other than PDF and DOCX are rejected.
- Jobs are kept in server memory, so they disappear when the server restarts. Download your file when it finishes.

## Licence

MIT. See `LICENSE`.
