# Scholarship Keep — implementation plan

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

Build: 12–13 December 2026, Asia/Kolkata. Official deadline: 13 December, 21:00 IST. Target submission readiness: 19:00 IST. One solo project; disclose AI assistance; never submit without authorization.

## Milestones

- [x] M0: inspect workspace, rules, toolchain, free architecture and credential availability.
- [x] M1: minimal frontend/API, PDF and photograph extraction, real AI request, public deployment.
- [x] M2: typed source-grounded extraction and evidence viewer; adversarial logic checks.
- [x] M3: all seven PS-03 requirements: multipage PDF/photo, two languages, facts, checklist, cited Q&A, risky-term explanations and advice boundary; consent/deletion.
- [x] M4: revised-notice comparison, applicability/conflicts, clarification draft.
- [x] M5: printable plan, calendar export, responsive accessible UI.
- [x] M6: fixture and browser verification with honest results.
- [x] M7: README, samples, local narrated demo, public repo/live URL checks and handover. Public video uploaded and public viewing verified. Hackathon submission is intentionally on hold at the user's request.

Each milestone: implement increment → verify behaviour → fix → record evidence → commit. Dependencies blocked by credentials remain explicitly pending; continue independent work only.

## Priorities and acceptance

P0: source clause → requirement → action/evidence → deadline; bilingual explanation; accurate citations; uncertainty; checklist; no claim of approval; privacy-safe public/fictional inputs.
P1: document version changes with no automatic supersession; exports and clarification.
P2: read aloud and simplified reading only after core checks pass.

## Architecture

React/TypeScript/Vite; PDF.js and browser Tesseract OCR; Gemini structured output through a small Cloudflare Worker; no server document database; explicit optional local persistence. Free plans only. Limits: 3 documents, 20 pages, 6 OCR pages, 10 MB combined, 40,000 characters. Original files remain in browser. Gemini unpaid processing accepts only public/nonpersonal inputs. Never log input content or secrets.

## Validation

Fictional basic policy, AND/OR/exceptions, revised/conflicting notices, absent deadline, photo, unreadable image, prompt injection. Assert accurate critical fields, source quotes and refusal; browser checks for upload/checklist/languages/comparison/exports/clearing/errors. Live AI accuracy and public deployed behaviour must be observed separately from fixture tests.

## Sources checked

- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/rules
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/problems/3 (read earlier in this chat; web tool currently errors; retry via public page)
- https://aistudio.google.com/docs/models/gemini-3.1-flash-lite
- https://aistudio.google.com/docs/terms
- https://developers.cloudflare.com/workers/platform/pricing/
