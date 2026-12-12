# Judge-style bug audit — 12 December 2026 IST

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

Scope: current official PS-03 statement and full rules; saved UPGRADE_IMPLEMENTATION_PROMPT.md; real app behavior, source-grounding, revision workflow, privacy and exports. The latest user instruction overrides the prompt's older demo automation: no demo recording/audio/encoding/upload now, no submission. Final demo is deferred and must include captions with narration.

Official sources checked again:
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/problems/3
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/rules

## Baseline and reproductions

Baseline: 48 unit checks and production build passed, proving that a green existing suite did not cover every defect. Four newly written negative unit checks failed against the previous code: normalized-empty quotations, duplicate document IDs, recombined dates, and unvalidated comparison numbers. A new delayed-response browser test also failed because editing text left consent checked and could allow the old request result to return. The calendar source-namespace test failed because separate documents produced identical event UIDs. These regressions now pass.

## Fixed findings

| ID | Finding | Fix and evidence |
| --- | --- | --- |
| J01 | Whitespace-only quotations could satisfy raw string length and match every page after normalization | Require meaningful normalized quote length and nonempty trimmed source IDs; Worker transport regression rejects fake evidence after at most two generation attempts |
| J02 | Separately supported day/month/year tokens could form an unstated date | Check complete date relationships per quotation, including English/Hindi dates and ISO forms; reject a recombined date even when each token exists |
| J03 | Version-change explanations did not receive numeric/date grounding checks | Validate each change against its own before/after evidence; validate top-level numerical claims against the provided documents; prompt forbids invented extension durations |
| J04 | Duplicate document/version/card identifiers could point the viewer at the wrong source or create ambiguous React cards | Reject duplicate document/page IDs, cross-version collisions before model transport, duplicate fact/concern/change IDs; retain distinct original/new evidence |
| J05 | Text edits retained the old reviewed-text consent | Reset consent, scope acknowledgement and source review when document state changes; revised-notice edits reset their own consent |
| J06 | An in-flight analysis/answer could return after source edits | Abort outstanding work and guard every async commit by source-work version; delayed-response browser regression passes |
| J07 | Comparison could return stale evidence after the revised text changed | Independent comparison cancellation/version guard; stale results/errors cannot repopulate an edited or cleared workspace |
| J08 | Clear was disabled during work; local OCR/PDF work and malformed PDF load failures lacked complete cancellation/cleanup | Clear remains available; abort fetches/local processing, terminate OCR workers, destroy PDF tasks even on load failure, revoke abandoned URLs and release canvases; invalid-PDF/clear/abort regressions pass |
| J09 | Different scholarships with the same generated task ID/date exported the same calendar UID | Stable source-namespaced event IDs prevent cross-scholarship event replacement |
| J10 | Bare carriage returns were not escaped in calendar text | Escape CRLF, CR and LF; regression confirms no unescaped CR survives |

Additional judge-facing improvements: chat now displays the exact original quotation inline, with original-page access; calendar exports describe the current analysed set and explain that a new import may not remove old events. These are transparency/usability improvements, not claims of model accuracy.

## Rule and feature assessment

The implementation retains all seven PS-03 technical requirements and its four accessibility/export/comparison bonuses. Judge checks cover two-page PDF, English/Hindi, amounts/dates, three questions including missing information, image OCR and risky clauses. Source-quoted explanation is not an eligibility decision. Uploaded binary files are not persisted; saving text/plan is opt-in; clearing cancels pending work. Quota/validation failure must not substitute the prewritten sample.

This is a bounded audit, not proof that every possible bug has been found. Exact quotations and numeric agreement cannot establish semantic completeness. Independent student/Hindi review is still pending; see USER_VALIDATION_TASK_PACK.md. Browser speech depends on available device voices. Free provider capacity remains shared and may be unavailable. The current demo is a draft and is deliberately not regenerated during this audit.

## Final verification

Actual final check counts, public deployment and live-flow results are recorded below after completion. Failed baseline regressions and earlier model-evaluation evidence remain documented; no general accuracy percentage or guaranteed winning score is claimed.

Final results: 59 unit checks pass; 15 non-live browser checks pass (two live-provider tests are skipped by default and were separately enabled). Actual public PDF/three-question/comparison flow passed in 33.3s; public photo/OCR/AI flow passed in 16.9s. The 20-page/37,767-character boundary fixture returned HTTP 200 in 18,724ms; this is a synthetic payload check, not a CPU profile or accuracy benchmark. New mobile inline-evidence test passes with no horizontal document overflow; its screenshot is explicitly labelled simulated API response and is not live-model evidence.

A later mobile test selector initially chose a hidden quotation inside the collapsed atomic-claims details; it was corrected to select the direct answer quotation. Product inline evidence was visible throughout. The initial formatting check warning was corrected; no failed test is hidden as a product success.

Date checks now also cover abbreviated/compact month names and preserve ambiguous numeric date sequences without guessing a locale. Calendar event IDs are source-namespaced; imports still depend on the user's calendar behavior and cannot promise automatic removal of obsolete events.

Final deployed version: 0bd84ec6-412e-4a55-a2a7-222804f8ee15. Existing free accounts/model remain unchanged. Demo work stayed deferred; no video/audio was generated or uploaded, and the hackathon form was not opened or submitted during this audit.

Actual public optional source review also passed on the patched build: HTTP 200, reviewed. See evaluation/judge-public-verification.json. This is one live case, not semantic proof.
