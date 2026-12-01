# Scope

## Principles

- The server URL is a preference (default proposed: `https://api.stirling.com`), so
  the cloud API and self-hosted instances are both supported.
- The API key is a Raycast password preference. It is never stored in this repository.
- Results are saved next to the source file and never overwrite it.
- Input comes from the Finder selection, with a file picker as fallback.

## Commands (v1)

All paths are relative to `/api/v1`.

| Command | Endpoints |
|---|---|
| Compress PDF | `misc/compress-pdf` |
| Merge PDFs | `general/merge-pdfs` |
| Split PDF | `general/split-pages`, `general/split-by-size-or-count` |
| OCR PDF | `misc/ocr-pdf` |
| Convert to PDF | `convert/file/pdf`, `convert/img/pdf`, `convert/url/pdf` |
| Convert from PDF | `convert/pdf/word`, `convert/pdf/text`, `convert/pdf/markdown`, `convert/pdf/img`, `convert/pdf/pdfa` |
| Organize Pages | `general/rotate-pdf`, `general/remove-pages`, `general/rearrange-pages` |
| Protect / Unlock PDF | `security/add-password`, `security/remove-password` |
| Redact PDF | `security/auto-redact` |
| Sanitize PDF | `security/sanitize-pdf` |

Later: watermark, signature, pipelines, Raycast AI tools.

## API notes

Read from the public spec (`https://api.stirling.com/v1/api-docs`, version 3.5.0) on
2026-12-01. No authenticated call has been made yet.

- Authentication: `X-API-KEY` header.
- Input: `multipart/form-data`, file in `fileInput` (array for merge and image to PDF).
- Documented errors: 400, 413, 422 and 500 with a JSON body.
- Output: several endpoints declare `*/*`, or PDF, ZIP or image depending on the
  result. Derive the file name and extension from the response headers.
- `GET /info/status` answers without a key; `GET /info/health` returns 401.
- Single-file endpoints also accept `fileId`, described as usable after a job run in
  async mode, and `general/job/{jobId}` routes exist. The operations inspected list no
  parameter to enable async mode: to be confirmed.

## Open points

- Default backend and key provisioning.
- Cloud credit cost per operation.
- Async or single long request for OCR and conversions.
- In cloud mode, PDFs and entered passwords are sent to Stirling servers: state it in
  the README before publishing.
