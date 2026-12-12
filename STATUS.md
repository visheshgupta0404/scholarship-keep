# Build status

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

## Current refinement release — 12 December 2026 IST

Deployed: `aef6d15d-a298-40fe-851b-14220b57b0c7`. See WORK_LEDGER.md for the reconciled Markdown plans, confirmed fixes and verification. Local checks: 75 unit tests and 22 non-live browser tests passed. Frozen candidate: 15/15 fixture expectations (13 answers plus two scope blocks), not a general accuracy claim. Actual PDF/photo AI flows passed after the conjunction correction. Final public release checks are recorded in WORK_LEDGER.md.

New behavior: per-item evidence and bounded contradiction checks; full-clause review/unresolved notice; mixed-page OCR recovery; checklist update impact and session history; quota countdown; evidence packet and source-dialog focus return. No task completion transfers automatically to changed instructions. Human validation, captioned/narrated demo production and submission remain on hold.

## Historical checkpoints

## Earlier judge-audit checkpoint — 12 December 2026 IST

Current judge-audit build: 0bd84ec6-412e-4a55-a2a7-222804f8ee15. Added chat/conditional numerical checks, separately cited structured answers, optional bounded model review, explicit logical groups, classified source review, conservative scope checks and OCR review gates. Implementation prompt: UPGRADE_IMPLEMENTATION_PROMPT.md. Full technical compliance review: HACKATHON_REVIEW.md. Entry remains unsubmitted. Demo production is deferred; final narration must include synchronized captions.

App: https://scholarship-keep.visheshg990.workers.dev

Repository: https://github.com/visheshgupta0404/scholarship-keep

M0–M6 implemented and locally verified; public actual-AI browser flow passes. M7 materials prepared, including a local narrated live-app demo. Video uploaded to Drive and public viewing verified; entry is intentionally unsubmitted at the user's request. No paid plans activated. API key remains ignored locally and a server secret remotely.

Latest checks: production build and formatting; 59 unit checks; 15 local browser tests; real public PDF/three-question/comparison (33.3s) and photo/OCR/AI (16.9s) flows; 20-page/37,767-character payload HTTP 200. See JUDGE_AUDIT.md for reproduced defects, fixes and remaining limits. OCR succeeds on a synthetic printed page and rejects a blank image. Public 20-page/37,767-character payload returned HTTP 200.

Known observed limitation: some unfamiliar model quotations fail strict source matching even after one bounded repair; results are withheld. EVALUATION.md records failures and a successful separate diagnostic, rather than claiming perfect accuracy. No real-user study, general accuracy or production CPU profile is claimed.

Final source-preview fix: replaced the native PDF iframe (blank in headless recording) with PDF.js canvas rendering. Rebuilt, reran 15 unit checks and 7 local browser tests, deployed, and reran the actual-AI public flow including the canvas (passed, 14.5 seconds). Deployment at that checkpoint: `ee92bd2f-8d30-4b30-8435-941b21867f17`.

AI Studio account view confirms the supplied key's project is Free tier (billing not set up). Local narrated demo refreshed, 2:30.45, video/audio streams and representative frames inspected. Video subsequently uploaded privately during judge audit; hackathon submission was subsequently put on hold by the user. Repository handover commit includes implementation, reproducible fixtures, scoped live evidence, evaluation limitations and submission/demo text.

Judge audit fixes: comparison persistence, explicit revised-plan rebuild, both original/update file previews, printed warning sources and multiple-date rejection. New fictional policy and rebuilt deadline tested with real AI. Public app/repository/PDF links work anonymously; video is public (anyone-reader metadata and anonymous HTTP 200). Available browser asks for Edvinci login.

Later sections are chronological checkpoint notes, not the current deployment state.

## M0 — complete

12 December 2026, approximately 00:40 IST: empty project workspace; Node 24.11.1, npm 11.6.2, Git 2.52.0. Deadline remains open. Rules reconfirmed; previous PS-03 reading retained. No environment Gemini key or Cloudflare authentication found. No existing code modified.

## M1 — starting

Dependency: Gemini free API key and Cloudflare authentication needed for live verification. User asked asynchronously to provide ignored `.dev.vars`. Do not mark live AI/deployment complete until observed. Independent local implementation can continue.

No live AI result, public deployment, public repository, real-user evaluation or submitted entry exists yet.

## M1 / M2 / M3 local checkpoint — 12 December, approximately 01:05 IST

- Production build passes. Local Cloudflare runtime responds on port 5173.
- Workerd shipped with the toolchain rejects 12 December as newer than its supported runtime. Dev-only compatibility override uses 8 December; production config retains 12 December. No newer runtime-specific APIs are used.
- Original CLI `cf init` command is absent from cf 1.1.0 despite its readme. Auth status explicitly reports not logged in. Config authored against installed `cf/config` types; build produces Cloudflare Build Output.
- Browser PDF extraction passes on the two-page fictional sample.
- Eleven unit checks pass for grounding, date handling, missing evidence and comparison integrity.
- Four browser tests pass: sample/source/Hindi/checklist; PDF upload/consent/missing-key boundary; explicit local persistence/clear; 390px mobile overflow and clearing.
- Rendered start and workspace inspected in Chrome. Example is persistently labelled author-written, never represented as a live AI result.
- `.dev.vars` exists, is ignored, and initially contains a placeholder. User was shown the exact file location. No key printed or committed.
- M2 local logic complete. M3 interface implemented; live AI quality and OCR still need verification. M1 public/live gates remain pending.

## M4 / M5 / M6 checkpoint — approximately 01:10 IST

- Implemented before/after comparison with scope/clarification state and preserved original plan. Author-written comparison is visibly labelled and never substituted into live calls.
- Printable complete checklist, cited sources, full-day .ics events and editable clarification draft implemented.
- 14 unit checks and 7 browser tests pass; OCR reads the fictional printed-page image and rejects a blank image. No photographed personal material used.
- Real AI inference, model interpretation accuracy and unfamiliar-document quality remain unverified pending the key.
- Prepared README, evaluation scope, submission paragraph and timed demo script. Video not recorded or uploaded.
- Cloudflare OAuth sign-in initiated after user confirmed account availability; awaiting device authorization. No paid plan activated.
- Existing GitHub credentials are available; public repository publication planned after scan/checks. No existing repository will be overwritten.

Final judge-audit deployment: ad6c7039-b957-4ce7-8a57-13c539fbc831. Public demo: https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view

Reliability corpus: initial full run 11/15 frozen regex checks; second full run 14/15; the remaining exception was then fixed with condition-specific evidence and passed a targeted live generation + optional review. Initial artifacts remain. This is not a single perfect benchmark run or general accuracy claim. Independent human student/Hindi review is pending; task pack prepared.

Final public release verification: both real provider flows passed on aef6d15d-a298-40fe-851b-14220b57b0c7: PDF/three questions/comparison 21.4 seconds; photo/OCR/analysis 19.9 seconds. Nine targeted public checks passed. Summary artifact: evaluation/refinement-final-verification.json. No demo work or submission; human reviews remain pending.

Latest unfamiliar-document audit: see UNFAMILIAR_JUDGE_AUDIT.md. Submission readiness is blocked by safe 422 rejections on two new fixtures. Information-only letter classification is fixed and live-verified. Do not interpret earlier passing fixture counts as general readiness. Demo/submission remain on hold.

## Failure resolution — 13 December 2026 IST

Known Kesar/Aster blockers are resolved on the unchanged fixtures. Latest public run: evaluation/unfamiliar-judge-resolved.json. All seven real operations returned 200, with no page errors. Eleven result checks in evaluation/failure-resolution-checks.json pass: amount/date, optional progress report, conditional repayment with no invented calendar date, OR evidence, nonautomatic exception, unknown payment date, revised deadline, zero fabricated information-letter tasks and Aster image facts/date. Kesar contains seven interpreted actions; none of the three analyses needed fallback review tasks in this run.

Root cause and fix: the model sometimes concatenated noncontiguous real source sentences into one citation. The resolver splits these only if every sentence independently matches the same identified source page exactly. Invented wording, wrong pages and unsupported numerical/meaning claims remain rejected. The validation suite covers these distinctions. Single-sentence misquotes are not fuzzily repaired.

Coverage repair remains bounded to two model attempts. If a grounded result still has unmapped source clauses, code adds explicitly labeled source-review tasks preserving original quotations, rather than inventing instructions or discarding all useful supported output. These tasks retain unresolved status in source coverage, receive no calendar date, and are not claims of interpreted compliance. Model-supplied origin labels are removed. Quotes are bounded to the existing size limit. The review-task display was also moved outside the optional condition wrapper so it is visible even without a condition field; an actual browser regression caught this issue.

Validation: 90 unit checks; 23 non-live browser checks; one additional targeted public display check; seven real public operations plus eleven stored-result assertions. Build and formatting pass. Final deployment 784cd286-5525-4b3a-8bbd-c8abdea86400. The seven-operation run exercised the same backend immediately before the final frontend-only review-label display fix; that final display passed the public targeted check. All prior failures are retained. These finite results do not prove general model accuracy or independent Hindi quality.

Remaining before submission: final current demo under three minutes with synchronized narration/captions (only when requested); final public-link/README/description/quota checks; explicit submission authorization. Actual student/Hindi review and real-camera testing remain recommended and pending. No paid services were enabled, no demo was generated and no project was submitted.

## Pre-demo automated completion — 13 December 2026 IST

See PRE_DEMO_HANDOFF.md. User explicitly chose to arrange human/Hindi/camera checks later; those remain pending, with no fabricated validation. Public links and secret exclusion checks pass. Final keyboard, English/Hindi simulated 200% zoom, internal-card clipping, 390 px comparison and browser-error checks pass. Visual inspection found and fixed a magnified-layout clipping bug using content-width container queries. Eight affected browser regressions, production build and formatting pass. Current deployment: 13476689-6d31-400a-8a61-64f66ce24b6d. Prior evidence remains 90 unit checks, 23 non-live browser checks and seven successful real unfamiliar-document operations. No new model calls were needed for this CSS/hand-off pass. Automated pre-demo work is complete; no demo/video/audio production or submission performed.
