# Consolidated engineering work ledger

**Submission complete — 13 December 2026, 7:46 PM IST:** User explicitly authorized the final submit. The event page confirmed the entry was submitted, reported an email confirmation and retained the correct track and final links. See SUBMISSION.md and evaluation/submission-confirmation.json. Earlier submission holds below are historical. No product changes were made during submission.

**Latest video revision:** Removed zoom-in/out effects at the user's request. Preserved the accepted student story, narration, captions, chapter transitions and 2:55.40 duration. No app changes or submission.

**13 December storyline revision:** At the user's request, the final demo now opens with a fictional student's problem, guides the viewer through the existing verified workflow with gentle zooms, and ends with a polite thank-you. No product behavior or validation claims changed.

**13 December final-demo update:** The user explicitly resumed and authorized final video production. This supersedes older demo holds below. Current deliverables are recorded in DEMO.md and evaluation/final-demo-validation.json. Submission is prepared but remains unsent; independent student/Hindi/camera checks are still pending.

This ledger reconciles the 16 project Markdown files present at the start of this pass. Their names, headings, line counts and SHA-256 hashes are recorded in `evaluation/markdown-plan-inventory.json`. Historical test counts and deployment IDs remain historical evidence; they are not open tasks or current status. User instructions take precedence: free operation, no submission, no demo/audio/video work now, final demo captions plus narration later, and actual reviewers later.

## Document reconciliation

| File | Working instruction and disposition |
|---|---|
| PLAN.md | Original M0–M7 delivery exists. Current work is reliability refinement; old demo milestone denotes a draft, not permission to regenerate. |
| UPGRADE_IMPLEMENTATION_PROMPT.md | Original six stages already implemented. Continue source evidence, logical groups, review, scope/OCR and bounded verification; latest demo hold overrides its old delivery instructions. |
| UPGRADE_PROGRESS.md | Historical checkpoints retained; this ledger is the current task list. |
| DEEP_PROJECT_REVIEW.md | Current engineering recommendations; detailed mapping below. |
| JUDGE_AUDIT.md | Earlier fixes retained; regression suite rerun with new behavior. |
| HACKATHON_REVIEW.md | PS-03 scope preserved; no eligibility score, extra domain or unsupported winner claim. |
| WORKER_PROFILE_REVIEW.md | CPU capture inconclusive. No performance symptom justifies further speculative profiling. |
| PERFORMANCE.md | Preserve lazy loading; assess bundle change. No broad state rewrite solely to reduce line count. |
| EVALUATION.md | Historical baseline remains. Record candidate results separately; do not overwrite failures or claim general accuracy. |
| STATUS.md | Replace stale current summary with current verification after delivery. |
| README.md | Update behavior, mixed-page sample, recovery and limitations after verification. |
| SUBMISSION.md | Prepared text only; never submit during this work. |
| DEMO.md | Deferred. No recording, narration, encoding or upload; final synchronized captions and audio later. |
| USER_VALIDATION_TASK_PACK.md | Protocol ready; actual participants pending by user choice. |
| REVIEWER_CHECKLIST.md | Ready for future real student sessions. Do not fill in outcomes. |
| HINDI_REVIEW_CHECKLIST.md | Ready for future fluent independent review. Automated bounds checks are not that review. |

## Implementation stages

1. **Evidence and meaning checks — implemented.** Per-item optional citations, named-proof/wording checks, supported numeric-comparator contradictions, explicit negated-amount and nonautomatic-approval contradictions. Explicit Hindi comparator/digit forms included. Reproduced counterexamples have rejection regressions. Existing requirements and bilingual fields remain the authoritative records; parsed numeric conditions are included in the evidence packet. This is deliberately a supported-grammar safeguard, not a universal entailment engine.
2. **Completeness review — implemented.** Full-clause quotation linkage, stable clause keys, linked output IDs and reasons. Actionable clauses cannot be treated as reviewed merely because a warning/summary quotes them. Empty action plans with apparent obligations are rejected. Visible unresolved-obligation notice links to the review queue. Manual labels are reader decisions, not model correctness certificates.
3. **Mixed-page OCR — implemented.** Sparse searchable text plus PDF image operators triggers image reading. Manual per-page PDF reread replaces transcription, resets old analysis/review/consent and preserves prior text on failure. Rendered PDF images capped at four million pixels with review caution. Fictional two-page mixed fixture and actual browser OCR/recovery test added. Sparse-text/image routing is heuristic; dense text over image can require manual recovery. Standalone photo decode memory still depends on browser/image dimensions.
4. **Update impact — implemented.** Match old tasks using before-source evidence, display review-again status and before/after wording, require reader acknowledgement before rebuild. Prior checklist is session-only historical data; no completion transferred; clear/replace/restore removes history. Unmatched tasks are not asserted unchanged. New clauses remain visible in comparison; no automatic institution-side action or calendar synchronization.
5. **Quota recovery, export and accessibility — implemented.** Respect Retry-After, countdown and prevent new AI calls during cooldown; retain question/text/plan. Existing exact-source chat cache remains session-only; no shared document cache. Evidence JSON includes scope, current tasks, quotes and unresolved clauses without original binaries or full-page text. Sensitive-content notice present. Source dialog restores focus on close/Escape. New panels extracted into focused components; a wholesale state rewrite is deferred to avoid unmeasured risk.
6. **Frozen evaluation and delivery — implemented; final public checks below.** Existing 15-case corpus is unchanged. Candidate live results will be written to a new artifact; historical baselines stay separate. No claim of statistically comparable model accuracy. Full production build and local regression suite pass; public checks are recorded in the final section below.

## Verified local checkpoint

- 75 unit checks passed.
- 22 non-live browser checks passed; two explicit live tests skipped in that suite.
- Mixed PDF OCR recovered the date, then manual reread restored it after deliberate edit.
- Impact confirmation/history/clearing, quota countdown/draft preservation, evidence export, Escape/focus return and 390 px layout checks passed.
- Mobile impact screenshot inspected. An initial synthetic PDF stretched the source image and damaged recognition; its aspect ratio was corrected. A test selector initially ignored the checklist progress count and was corrected. These were test setup issues, not hidden successful runs.
- Core production build passed. Initial JS is about 310 KB uncompressed versus 409 KB before the prior performance pass. This increase buys the new safeguards; no fresh field-performance claim is made.

## Limits and held work

- Exact quotes, lexical support and comparator checks cannot establish arbitrary semantic correctness, complete extraction or Hindi translation quality. Unresolved source review remains necessary; no confidence/eligibility percentage is produced.
- Full typed extraction-to-render redesign or always-on additional semantic model calls are not prerequisites for these fixes. Current typed requirements and per-item citations were extended rather than replacing the entire working pipeline. Additional inference must demonstrate benefit on frozen cases before spending more free quota.
- A finite fixture suite does not establish real-camera, accessibility or model accuracy for every document/device. Broader keyboard/zoom/assistive-tech checks remain useful future validation.
- Independent reviewers are pending. Demo production and submission are on hold.

## Live diagnosis and correction

The first public candidate PDF flow returned 422; the photo flow passed. A separate bounded fictional diagnostic captured two outputs rejected by the old group-only AND check. Their item-level quotes and already-cited parent clause correctly supported medical certificate AND written approval; only the group-level quote referred to nonautomatic approval. Validation now requires a cited common relationship clause supporting every item, considering parent and item references as candidates. It exposes that existing quote with the group where space permits. It does not accept unrelated AND markers, drop the source check or add another retry. Both exact stored outputs pass offline revalidation; an explicit regression and the invented-document rejection pass. See `evaluation/conjunction-regression-revalidation.json`.

Additional regressions cover Hindi-source proof items (English labels are not required to occur in Hindi quotations) and fresh impact acknowledgement after every new comparison. The latter resets even when source files are unchanged. Earlier completed task history was tested with an actual checked item, not only an empty snapshot.

## Final release checkpoint

Deployed version: `aef6d15d-a298-40fe-851b-14220b57b0c7` on the existing free Worker/model. Source review is memoized against analysis/documents so question typing and checklist toggles do not unnecessarily reclassify clauses.

The frozen 15-case candidate run met all 15 predefined checks: 13 HTTP 200 answers and two intended wrong-scope blocks. Corpus SHA-256: `52840af8ada0acf03393810b43bb188c293883e5dde21222eab8456bf6182659`. Results: `evaluation/reliability-deep-live-results.json` and `evaluation/refinement-evaluation-summary.json`. This was one paced run, without selective retries. Earlier runs remain historical; no statistically controlled improvement percentage is inferred. The full run exercised deployment d32f78ca; later final changes affect Hindi-source logic-item checks, acknowledgement reset and source-review memoization, not that Q&A path.

The real PDF/three-question/comparison and photo/OCR/AI flows passed after the conjunction correction (29.6 s and 15.5 s). Five new public feature checks also passed; completed-task history and acknowledgement reset have additional targeted checks. Final post-release verification: nine targeted public browser checks passed in 28.9 seconds, covering mixed-page recovery, saved task history/clear, quota recovery, packet/focus, mobile layout, fresh acknowledgement, source classification and OCR review. Independent Hindi review is still not completed by these automated checks.

Public app, repository and all three policy/update/mixed PDF links returned HTTP 200. The local secret files are untracked, and the real local Gemini key was not found in built client assets. No credentials were printed. No new service, paid plan, demo or submission was enabled.

Final public release verification: both real provider flows passed on aef6d15d-a298-40fe-851b-14220b57b0c7: PDF/three questions/comparison 21.4 seconds; photo/OCR/analysis 19.9 seconds. Nine targeted public checks passed. Summary artifact: evaluation/refinement-final-verification.json. No demo work or submission; human reviews remain pending.

## Failure resolution — 13 December 2026 IST

Known Kesar/Aster blockers are resolved on the unchanged fixtures. Latest public run: evaluation/unfamiliar-judge-resolved.json. All seven real operations returned 200, with no page errors. Eleven result checks in evaluation/failure-resolution-checks.json pass: amount/date, optional progress report, conditional repayment with no invented calendar date, OR evidence, nonautomatic exception, unknown payment date, revised deadline, zero fabricated information-letter tasks and Aster image facts/date. Kesar contains seven interpreted actions; none of the three analyses needed fallback review tasks in this run.

Root cause and fix: the model sometimes concatenated noncontiguous real source sentences into one citation. The resolver splits these only if every sentence independently matches the same identified source page exactly. Invented wording, wrong pages and unsupported numerical/meaning claims remain rejected. The validation suite covers these distinctions. Single-sentence misquotes are not fuzzily repaired.

Coverage repair remains bounded to two model attempts. If a grounded result still has unmapped source clauses, code adds explicitly labeled source-review tasks preserving original quotations, rather than inventing instructions or discarding all useful supported output. These tasks retain unresolved status in source coverage, receive no calendar date, and are not claims of interpreted compliance. Model-supplied origin labels are removed. Quotes are bounded to the existing size limit. The review-task display was also moved outside the optional condition wrapper so it is visible even without a condition field; an actual browser regression caught this issue.

Validation: 90 unit checks; 23 non-live browser checks; one additional targeted public display check; seven real public operations plus eleven stored-result assertions. Build and formatting pass. Final deployment 784cd286-5525-4b3a-8bbd-c8abdea86400. The seven-operation run exercised the same backend immediately before the final frontend-only review-label display fix; that final display passed the public targeted check. All prior failures are retained. These finite results do not prove general model accuracy or independent Hindi quality.

Remaining before submission: final current demo under three minutes with synchronized narration/captions (only when requested); final public-link/README/description/quota checks; explicit submission authorization. Actual student/Hindi review and real-camera testing remain recommended and pending. No paid services were enabled, no demo was generated and no project was submitted.

## Pre-demo automated completion — 13 December 2026 IST

See PRE_DEMO_HANDOFF.md. User explicitly chose to arrange human/Hindi/camera checks later; those remain pending, with no fabricated validation. Public links and secret exclusion checks pass. Final keyboard, English/Hindi simulated 200% zoom, internal-card clipping, 390 px comparison and browser-error checks pass. Visual inspection found and fixed a magnified-layout clipping bug using content-width container queries. Eight affected browser regressions, production build and formatting pass. Current deployment: 13476689-6d31-400a-8a61-64f66ce24b6d. Prior evidence remains 90 unit checks, 23 non-live browser checks and seven successful real unfamiliar-document operations. No new model calls were needed for this CSS/hand-off pass. Automated pre-demo work is complete; no demo/video/audio production or submission performed.

## Senior tester closure — 13 December 2026 IST

All eleven interactive audit findings were addressed and deployed. The final release passed 108 unit tests, 27 public browser regressions, a five-operation real AI PDF/update/rebuild flow, seven unfamiliar real API operations and eleven fixture-specific content assertions. All 17 checked public links and five keyboard/reflow checks passed. Earlier failed numerical/citation outputs, an invalid IF/THEN-as-AND repayment output, and a provider timeout were retained rather than counted as passes. See [SENIOR_TESTER_FIX_VERIFICATION.md](SENIOR_TESTER_FIX_VERIFICATION.md) and `evaluation/senior-fixes/verification-summary.json` for scope, artifacts and deployment identity.

Analysis uses at most two general attempts plus one coverage-only repair when a validated base exists. Short model source aliases are restored before validation; only exact or typography-equivalent source wording can be recovered, without adding/deleting words or negations. IF/THEN duties are represented as condition/action, not invented AND groups. One initial provider-fetch timeout may be retried, while repeated timeouts and quota exhaustion remain bounded. Unsupported outputs are never accepted to manufacture success.

Independent student/Hindi reviews and a physical-camera test remain deferred. No new demo, audio/captions or submission was created. The user requested a normal laptop shutdown after completion and saved work.
