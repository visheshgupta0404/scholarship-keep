# Reliability upgrade progress

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

Entry must remain unsubmitted. Existing free-tier accounts and stack only.

Latest direction: defer all further demo production until the final stage. The final demo must include synchronized captions alongside the narration. Existing videos are drafts.

- [x] Stage 0: inspected baseline and saved UPGRADE_IMPLEMENTATION_PROMPT.md before code edits.
- [x] Stage 1: chat numerical grounding.
- [x] Stage 2: structured answers and optional bounded verification.
- [x] Stage 3: explicit logical conditions.
- [x] Stage 4: classified source review.
- [x] Stage 5: scope and OCR review safeguards.
- [x] Stage 6: evaluation, documentation, deployment and public checks.

Independent student usability and Hindi review cannot be fabricated; prepare a task pack and report those checks pending real participants.

Stages 1-2: 29 unit tests and production build passed. Verification has one bounded additional call and fail-closed results; live smoke and browser regressions remain in final stage.

Stage 3: 31 unit checks and production build passed. AND/OR require explicit operator evidence; nonautomatic approval and exception bounds remain source-linked.

Stages 4-5: 35 unit checks and production build passed. Classified linkage is not semantic completeness. Scope uses labelled academic cycles, not issue years. OCR thresholds are review heuristics; original text is not auto-corrected. Browser regressions and live cases are next.

Final-stage checkpoint: 44 unit checks, 11 local browser checks and formatting pass. Initial 15-case real-model run: 11 frozen checks passed; one optional-case regex missed the correct phrase not a mandatory, one month-token false positive (may) was fixed, one numeric exception result was safely withheld, and one supersession call timed out. Initial artifacts preserved. A second paced run is in progress; no perfect/general accuracy claim is made.

Release checks: 46 unit checks, formatting, build and 11 local browser tests pass. Deployed PDF + three questions + comparison and photo OCR tests pass. Public optional extra review returned 200/reviewed. Second corpus run: 14/15; separately cited conditions fixed the remaining exception, which passed a targeted real generation and extra review. Demo refresh and final Git/public-link handover are in progress.

All six engineering stages complete. Public build d55cc27a-cb71-4af6-b3b0-724e851add47. Final demo refreshed (2:30.45), complete media decode and representative frames checked, public file updated in place. Independent human validation remains pending as stated, not part of the completed automated work. Entry remains unsubmitted.

Final boundary audit: scoped chat and original-document OCR in comparisons also fail before model transport. 48 unit tests pass. Final release 2826b2a8-7194-4b29-8e16-490d634969d6. Public guard requests return 400 as intended; health remains configured. Demo checksum matches the public Drive file, and anyone-reader permission remains enabled.

Judge-audit follow-through: saved prompt executed under the no-demo/no-submission override. Baseline regressions reproduced evidence, date, identity and stale-work defects; fixes and test outcomes are in JUDGE_AUDIT.md. 59 unit checks and 15 browser checks pass, with both real public provider flows separately passing. Final audit build 0bd84ec6-412e-4a55-a2a7-222804f8ee15. No final demo/caption work started.

## Performance pass — 12 December 2026

Targeted loading optimizations are deployed. Main JS reduced from 408.98 KB to 298.91 KB; median mobile lab LCP reduced from 2,648 ms to 2,032 ms (three runs per version). All 59 unit tests, 15 non-live browser checks and both explicit public live tests pass. Photo OCR now avoids PDF.js downloads. See PERFORMANCE.md for raw evidence, OCR working-set measurements and CPU-profile limitations. Independent student/Hindi review remains pending. Demo production and submission remain on hold.

## Profiling and reviewer handoff follow-up

Real workload profiling attempted; results and limitations are recorded in WORKER_PROFILE_REVIEW.md. Fixed a reproduced model-validation error response (400 technical message -> 422 recoverable message), preserving strict validation and bounded retries. Build, 60 unit checks and five targeted public browser checks pass. Student and Hindi checklists plus empty CSV result sheets are prepared. User opted to arrange reviewers later. No independent-review claim, demo production or submission.

## Consolidated refinement

WORK_LEDGER.md reconciles all 16 prior Markdown files and records each implemented stage. New source-evidence, completeness, mixed-PDF recovery, update-impact, cooldown/export and focus fixes are implemented. 75 unit checks, 22 local browser checks and the 15-case frozen candidate pass their limited assertions. Deployment aef6d15d-a298-40fe-851b-14220b57b0c7. Final public checks are in the ledger. Actual reviewers remain later by user choice; demo and submission remain deferred.
