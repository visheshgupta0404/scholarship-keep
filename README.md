# Scholarship Keep

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Final captioned demo production is authorized and tracked in DEMO.md. Independent human review remains pending; the entry was submitted on 13 December at 7:46 PM IST.

**Every condition. A clear next step.**

Scholarship Keep turns public scholarship renewal policies and notices into a source-backed action plan in English and Hindi. Its central workflow is **source clause → condition → action/evidence → deadline → user-marked completion**. It explains documents; it does not approve renewal or decide eligibility.

Edvinci AI Hackathon 2026 · PS-03: AI for local communities · solo entry by Vishesh Gupta.

## Deployment status

Local app: http://127.0.0.1:5173

Public app: https://scholarship-keep.visheshg990.workers.dev

Public repository: https://github.com/visheshgupta0404/scholarship-keep

Final captioned demo (2:55.40, English narration): https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view

Verified using real Gemini calls and fictional documents. Video viewing is public without sign-in. Project build and public deliverables are complete. The hackathon entry was successfully submitted on 13 December 2026 at 7:46 PM IST; see [SUBMISSION.md](SUBMISSION.md).

## Judge audit and current status

See [JUDGE_AUDIT.md](JUDGE_AUDIT.md) for reproduced evidence-validation, stale-request, cancellation and calendar defects and their fixes. Current automated regression checks: 108 unit tests, 27 non-live browser tests, separately enabled real public PDF/photo flows and a successful 20-page synthetic payload. Chat shows original quotations inline. Editing source text resets review and cancels outdated requests; clearing is available while processing. Numeric dates cannot borrow a different day/month/year from another cited clause. Calendar exports use distinct source-based event IDs and escape all line endings.

The final demo shows genuine live model operations with fictional documents, synchronized captions and synthetic narration. Processing waits are shortened and labelled. See [DEMO.md](DEMO.md) for chapters and verification. The hackathon entry is submitted; final links are recorded in [SUBMISSION.md](SUBMISSION.md).

## Reliability upgrade implementation

The full staged engineering prompt is in [UPGRADE_IMPLEMENTATION_PROMPT.md](UPGRADE_IMPLEMENTATION_PROMPT.md); actual stage results are tracked in [UPGRADE_PROGRESS.md](UPGRADE_PROGRESS.md).

- Chat checks numerical tokens, Hindi digits and date months against the answer/claim/condition's own quotations. Grouped amounts are normalized; ambiguous comma decimals are not silently changed.
- Answers separate the direct response, conditions, unknowns and atomic claims. Conditions have their own source quotations.
- Optional **Extra source check** uses one additional bounded call to the same free model. Unsupported, uncertain or failed verification yields needs-review rather than a confident unchecked response. This is model review, not a correctness guarantee; it uses additional shared free quota.
- Explicit AND/OR/exception groups use the same component in requirements, checklist, simple view and print. Bounds and nonautomatic approval remain visible; no eligibility engine is run.
- Source review labels all substantive passages as linked action, linked warning, background or needs review. Reader labels survive navigation within the session and reset with source changes. A quotation link is not proof of completeness.
- Scope cards show detected scholarship, labelled academic cycle, issue date and role. Known mismatches block merging; uncertain multi-document scope requires explicit review. Comparison cannot silently override differing or unknown scope.
- OCR retains the engine score and suspect low-confidence words/numbers. Flagged pages require original-page review before AI processing; editing invalidates that review. The thresholds (page below 75, words below 60, numeric tokens below 85) are review heuristics, not calibrated probabilities.

Independent student/Hindi review remains pending; use [USER_VALIDATION_TASK_PACK.md](USER_VALIDATION_TASK_PACK.md). No participant outcomes are fabricated.

## Try it

1. Choose **Explore the fictional sample** to inspect the authored example without using AI quota. The interface labels this as prewritten.
2. To test live AI, download the sample policy, upload the PDF, check extracted text, confirm its nonpersonal scope and click **Build my renewal plan**.
3. Inspect requirements and click **Source** to read their exact supporting quotations.
4. Switch English/Hindi, tick actions in **My checklist**, and ask follow-up questions.
5. In **Compare update**, upload the revised fictional notice. Compare scope and before/after evidence. Results survive tab changes. For an applicable, nonconflicting update, choose **Review documents and rebuild plan**, review both sources and run live AI again. A newer upload never silently replaces the current plan.
6. Export a printable plan or full-day calendar events. Calendar dates reflect the current analysed plan; separately compared updates take effect only after an explicit rebuild.
7. Clear the workspace when done. Optional device-local text/plan persistence is off by default.

## What works locally

- Text PDFs, scanned PDFs and JPG/PNG photographs, with local text review.
- Typed AI analysis, question and comparison endpoints, bounded inputs and responses.
- Bilingual explanations, source viewer, facts, requirements, checklist and uncertainty.
- Explicit conditional rules and exceptions represented as text with evidence.
- Revised-notice comparison and editable clarification draft.
- Simple view: one action at a time, preserving conditions, evidence, deadlines and warnings.
- Read-aloud with a matching browser/device voice when available; explicit unavailable state otherwise.
- Source-review ledger shows source passages without a linked plan quote, without claiming semantic completeness.
- Print stylesheet and .ics export with UTF-8 line folding.
- IndexedDB opt-in, restore and clearing; original binary files are not persisted.
- Responsive light interface, native modal source viewer, keyboard focus and labelled inputs.

Actual live checks are recorded in STATUS.md and EVALUATION.md. There is no hidden model mock or automatic sample substitution. A schema/source failure permits one bounded repair request; if validation still fails, the output is withheld.

## Run locally

Use a current supported Node version. cf 1.1.0 declares Node ^22.23.0, ^24.22.0 or ^26.12.0. The initial environment has Node 24.11.1: local build/tests passed, but upgrade/use a supported project runtime for CLI compatibility.

```powershell
npm ci
Copy-Item .dev.vars.example .dev.vars
# Edit .dev.vars; add a free Gemini API key. Never commit it.
npm run dev
```

`.dev.vars`:

```dotenv
GEMINI_API_KEY=your_server_side_key
GEMINI_MODEL=gemini-3.1-flash-lite
```

Keep all keys server-side; never use a VITE_ prefix. The local Cloudflare dev server may need restarting after secret changes.

```powershell
npm run build
npm test
npx playwright install chromium
npm run test:e2e
```

Start the dev server before running browser tests. Generate the authored fictional PDFs with `npm run fixtures`. The OCR browser test also creates a photographed-style printed notice and an unreadable PNG.

## Architecture

React + TypeScript + Vite frontend; PDF.js for reading/rendering PDFs; Tesseract.js for browser OCR; Cloudflare Worker for the API; Gemini structured JSON for interpretation; Zod schemas and source checks; no server document database, embedding API or vector store.

Original files → local extraction/OCR → user text review → Worker → Gemini → schema/source validation → action plan.

API routes:

- `GET /api/health`: reports whether a key is configured, not a guarantee that model quota is available.
- `POST /api/analyse`: `{ documents, scopeAcknowledged? }` → grounded analysis.
- `POST /api/ask`: `{ documents, question, verify? }` → answered / not-stated / ambiguous.
- `POST /api/compare`: `{ previous, documents }` → applicability and evidenced changes.

An exact quote match establishes that a passage exists, not that the model interpreted it correctly. Numeric claims in summaries, actions, conditions and warnings, plus calendar dates, have additional checks; interpretation still needs user review. Conditional logic is not executed as an eligibility decision. Four narrow literal rules supplement AI warnings for explicitly stated cost exclusions, late-submission restrictions, non-guaranteed approval and overlapping tuition awards. They quote the source and do not assess general policy fairness. These literal rules currently recognise English source wording; AI interpretation remains bilingual. When a revised document is included, literal supplementation is disabled so it cannot revive superseded rules; scoped AI interpretation and source review remain authoritative.

## Privacy and free operation

Only public, fictional or properly nonpersonal material is supported by this free hosted version. Do not upload personal award letters, transcripts, bank details, IDs, medical documents or confidential information. The app reminds you to check this before sending text.

Gemini unpaid-service terms permit product improvement/human review and prohibit sensitive, confidential or personal information. Confirmation does not override provider terms. Original files stay in the browser, but reviewed text/questions and generated responses are processed by the provider. Clearing the app removes app-held data; it does not delete provider processing records.

No document content or questions are deliberately logged. API responses use `Cache-Control: no-store`. Worker rate limiting is approximate and location-scoped; the free provider quota is still shared. No paid fallback, account rotation, subscription or purchased domain is configured.

Limits: 3 files, 20 total pages, 6 scanned/photo pages, 10 MB total input, 40,000 extracted characters. Oversized/unreadable input is rejected, not silently truncated. OCR is intended for clear printed text; handwriting and complex layouts are not guaranteed.

## Deploy for free

Read the current Cloudflare Free plan and ensure billing upgrades are not enabled. Authenticate with `npx cf auth login`. Build with `npm run build`. Set GEMINI_API_KEY as a server secret through Cloudflare or an ignored JSON secrets file containing only that key, then deploy Cloudflare Build Output with `npm run deploy`. GEMINI_MODEL is a nonsecret configuration value: do not upload it as a secret. The account subscription check returned no paid subscriptions during setup.

This is a cf-config project, not a Wrangler project. Do not create a competing Wrangler configuration. The installed cf CLI lacks the `init` command mentioned in its own readme; configuration was authored against installed package types.

Runtime compatibility target: 2026-12-08, matching the installed runtime in both development and production. The actual build/commit dates remain 12 December 2026 IST. Cloudflare rejected a 12 December compatibility target because its UTC date was still 11 December; runtime compatibility is not a claim about when project code was written.

## Samples and evaluation

Judge-ready samples: [two-page renewal PDF](public/samples/udaya-renewal-policy.pdf), [printed-page image](public/samples/printed-notice.png), [revised notice](public/samples/udaya-revised-notice.pdf).

Suggested judge questions: “Which costs does this award cover?”, “Is the medical attendance exception automatic?”, and “What exact date will the scholarship be paid?” The first two should quote the source; the last should remain unknown.

All fixtures in `public/samples` are fictional and carry explicit demonstration labels. No real scholarship recipient data is used. See HACKATHON_REVIEW.md for the official requirement matrix and candid competitive assessment. See EVALUATION.md for test scope and limitations, and `tests/` for reviewed expectations.

## AI assistance and dependencies

Vishesh Gupta directed the product and rules-based scope. Codex assisted with ideation, architecture, code, authored fixtures, debugging and automated tests. The prewritten sample plan was authored with AI coding assistance and manually checked against its fictional source; it is not a recorded inference or a user outcome.

Runtime AI: Gemini via its REST API. Open-source dependencies: React, React DOM, Vite, TypeScript, Tailwind CSS, PDF.js, Tesseract.js, Zod and Lucide. Tooling: Cloudflare cf/Vite plugin/Workers types, Vitest, Playwright, pdf-lib and Prettier. No third-party project template was copied. Retain dependency licences.

## Known limitations

- No institution integration, renewal approval, automatic application or email sending.
- No real-user study or proven reduction in missed renewals.
- Live checks cover the fictional policy and a few adversarial cases, not general Hindi/extraction accuracy or guaranteed future quota.
- An unfamiliar OR/ambiguous-date case was rejected for unmatched quotations even with bounded repair; a separate diagnostic run succeeded. Strict grounding sometimes withholds otherwise partially useful output. This limitation is disclosed in EVALUATION.md.
- Scope/conflict detection remains AI-assisted, with cited evidence and uncertainty.
- Comparison results are not automatically applied to the original checklist or calendar.
- No automatic background reminders; .ics is a user-initiated export.
- Device-local saving stores reviewed text/plan, not original file previews or comparison history.
- Read-aloud depends on installed/available voices; this does not bundle a Hindi voice. Speech controls/lifecycle are browser-tested with a simulated speech API, not a claim of audible output on every device.
- Source review is a quotation linkage aid, not proof that every obligation was understood.
- Keep the public app and repository available through results on 20 December 2026.

Official rules and all seven PS-03 requirements remain the authority. Submission is prepared separately and is never automatic.

## Latest reliability refinements

- Logic items may carry their own quotes; narrow contradiction/unsupported-proof checks supplement numeric/source validation. They do not prove general semantics or Hindi accuracy.
- Source review uses full-clause action linkage and exposes unresolved possible obligations. Empty plans with apparent source obligations are rejected.
- Sparse text plus images in a PDF triggers OCR; use **Read page image instead** to replace an incomplete page transcription. Check small numbers after any image reading. Original files must still be in the session for rereading.
- Compare updates to see task impact and confirm before rebuilding. Earlier completion is kept as session-only history, never applied to changed tasks automatically.
- Provider Retry-After produces an AI cooldown while drafts and manual review remain available.
- Download an evidence packet from My checklist; it contains quotations and interpreted text, so check it before sharing.
- Mixed text/image fixture: [mixed-notice.pdf](https://scholarship-keep.visheshg990.workers.dev/samples/mixed-notice.pdf). Recreate with `node scripts/mixed-fixture.mjs`.

Detailed work/status: [WORK_LEDGER.md](WORK_LEDGER.md). Independent student/Hindi reviews remain pending. Final captioned/narrated demo is deferred. Nothing has been submitted.

## Exact quotation and unresolved-clause handling

A concatenation of noncontiguous source sentences is split into separate citations only when each sentence independently matches the same source page verbatim. Fabricated wording is rejected. After bounded repair, unresolved coverage can appear as clearly labeled source-review tasks, with original quotes and no guessed calendar date. Such tasks remain unresolved in source review and do not certify compliance. Latest unfamiliar-policy/image audit: UNFAMILIAR_JUDGE_AUDIT.md.

## Senior tester fixes — 13 December 2026 IST

The eleven interactive audit findings now have targeted fixes and regressions. See [SENIOR_TESTER_FIX_VERIFICATION.md](SENIOR_TESTER_FIX_VERIFICATION.md) for the per-bug changes, current public validation and remaining human checks. Local saving is under **Device settings** on mobile and desktop. Reviewed rebuilds have an explicit warned return to the earlier plan until success. Broad document answers include a verbatim cross-page instruction inventory; incomplete lists remain uncertain. Coverage repair adds missing requirements to the validated base instead of regenerating it. No demo or submission has been made.
