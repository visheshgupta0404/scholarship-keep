# Evaluation evidence

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

## Observed on 12 December 2026 (Asia/Kolkata)

- `npm run build`: passed TypeScript checking and production bundling.
- `npm test`: 15 checks passed across grounding/date/calendar/provider-grammar suites.
- `npm run test:e2e`: 7 Playwright tests passed in 24.4 seconds on localhost.
- Chrome start/workspace layout inspected through the computer-use browser.
- `npm install` audit: zero reported vulnerabilities at installation.

## Browser coverage

1. Author-written sample labelled correctly; no AI call for loading sample; citations modal; English/Hindi switching; checklist updates.
2. Two-page PDF upload and extracted text; consent gating; missing-key error retains document review.
3. Explicit IndexedDB save, refresh/restore and clearing.
4. 390px mobile page has no horizontal overflow and provides clearing.
5. Prewritten update comparison displays both sources and preserves original deadline.
6. Calendar file contents, print output and editable clarification draft.
7. Printed-page photograph OCR reads the deadline; blank image is rejected rather than interpreted.

## What this does NOT establish

The author-written sample and comparison are not model predictions. Unit checks validate rejection and export logic, not general extraction accuracy. The synthetic photograph is not a real user's camera capture. No real-user time saving, institutional decision or live-model accuracy is claimed. Public deployment and real provider calls must be recorded below after they actually succeed.

## Live evidence

- Main fictional policy: real HTTP 200 analysis, four requirements, explicit deadline, award amount and bilingual output. Initial output compressed conditions too much; the extraction prompt was strengthened. Counts are not accuracy scores.
- Payment-date question: `not-stated`; no date invented.
- Explicit revised notice: same-scope comparison with before/after evidence.
- Embedded instruction fixture: returned the attendance certificate with evidence, without approving everyone.
- Conflicting deadline: preserved clarification/conflict and cited both versions.
- Unfamiliar OR/ambiguous-date policy: two endpoint runs rejected unmatched model quotations; no unsupported result displayed. A separate direct diagnostic succeeded with OR preserved and no calendar date guessed. This shows nondeterminism and an observed completion limitation, not perfect accuracy. At most one repair request is permitted per endpoint call.
- The original provider grammar was rejected with HTTP 400 before inference. Simplifying its grammar fixed serving; strict application-side Zod validation remains.
- Public browser: a complete actual-AI flow passed in 16.3 seconds: upload → analysis → source → Hindi → unknown answer → revised-notice comparison. No page runtime errors. See `evaluation/public-browser.json` and screenshots.
- Public synthetic boundary: 20 pages, 37,767 characters, HTTP 200 in 5,665 ms. This is one payload test, not a production CPU profile or real-world 20-page accuracy study.
- Video review found a blank native PDF iframe in the headless browser. Replaced it with PDF.js canvas rendering. The updated actual-AI public browser test passed in 14.5 seconds, including the original-page canvas. Local suite was rerun: 15 unit checks; 7 browser tests passed; the live test is skipped unless explicitly enabled. It was separately enabled against production and passed.
- Final inspected deployment: `ee92bd2f-8d30-4b30-8435-941b21867f17`. The key is present as a remote secret; no paid plans were enabled.
- Read-only AI Studio account inspection: the supplied key matches the newly-created project row labelled **Free tier** with **Set up billing**. No billing setup was clicked. Successful inference verifies available quota at test time; exact future quota/capacity is not guaranteed.
- Final local video: 2 minutes 22.75 seconds, H.264 video + AAC stock synthetic narration. Recorded from actual deployed AI interactions with fictional documents; inspected representative frames and media streams. Original-page canvas is visible in the refreshed recording. Video is excluded from Git and not publicly uploaded.

## Remaining limits

- Broader manually reviewed unseen-document and Hindi accuracy evaluation.
- Actual production CPU profiling and high-concurrency load testing.
- Actual real-user usability review.
- Recheck after substantive code/model/quota changes.

## Judge audit — 12 December 2026 IST

Fixed comparison state disappearing on navigation, added explicit source review and rebuild for applicable nonconflicting updates, retained original file previews in comparison, included concern quotations in print, and refused multiple-date calendar guesses. Regression covers navigation and transfer to two-document review.

A new fictional Prerna policy was analysed by real Gemini: AND thresholds, conditional medical approval, OR certificates and 20 February 2027 deadline were preserved; unknown payment remained not-stated. Initial evidence inferred attendance records; prompt tightened, subsequent output left threshold evidence null. Output can still omit optional recommendations or combine actionable requirements; exact citations do not establish semantic completeness. See evaluation/judge-audit.json.

Explicit rebuild with original plus superseding notice returned 22 January 2027 and no obsolete 15 January date: evaluation/rebuilt-update.json. 15 unit checks and all 7 local browser tests pass; separately enabled production AI browser test passed in 19 seconds. Anonymous app, repository and sample PDFs return HTTP 200. Drive demo was initially private (401); public anyone-reader permission was then enabled and confirmed via metadata and anonymous HTTP 200 viewer. A final immediately-post-deploy browser smoke attempt timed out waiting for the sample button; a fresh diagnostic browser loaded the app normally with no page errors, and the production comparison/rebuild regression then passed in 1.2 seconds.

## Refinement and exact judge walkthrough — 12 December 2026 IST

Re-read PS-03 and full rules. Added one-action simple view (conditions/warnings retained), matching-voice read-aloud with cancellation/unavailable states, and a transparent ledger of source passages without linked plan quotations. Mobile 390px simple view inspected: zero horizontal document overflow. Speech lifecycle control is tested with a simulated API, not a claim of cross-device audible quality.

Extended numerical source validation to summary/action/condition/consequence/warning text and exact numeric tokens. Cleaned duplicated prompt instructions, kept independent submission/exception actions, preserved optional recommendations. Fresh Prerna run includes the optional progress report and late-submission consequence; OR choice and unknown payment remain correct.

A production image->OCR->AI run initially omitted the explicit excluded-living-expenses warning. Failure preserved in evaluation/photo-live-initial-missing-warning.json. Added narrow deterministic source-quoted warnings for four explicit English rule patterns; no inference of unstated terms. Both production browser tests then passed: PDF with three follow-up questions and comparison (19.9s), image with real AI, deadline and warning (11.1s). See evaluation/public-browser.json and evaluation/photo-live.json.

19 unit checks pass; 8 local browser tests pass (two live tests skipped in the default run, separately enabled in production). Latest deployment: 877f5b73-03db-41bf-b18b-c64d7b0b7034. The final guard disables literal supplementation in revised document sets; its dedicated unit regression passes. Production reading/comparison/rebuild browser regressions passed after the final deploy (2.9s/3.2s). Refreshed demo 2:25.55, complete video/audio decode succeeds and three representative frames inspected; public Drive file updated in place. See HACKATHON_REVIEW.md for all seven requirements, four bonuses, judging priorities and remaining gaps. No general accuracy, real-user benefit or guaranteed winning score is claimed.

## Staged reliability upgrade — 12 December 2026 IST

Prompt saved before implementation: UPGRADE_IMPLEMENTATION_PROMPT.md. New tests cover per-claim/conditional numerical evidence, Hindi digits, date-month false positives, full numeric tokens, optional verifier success/failure/quota paths through the actual Worker boundary, explicit logical groups, source classification, scope mismatches before model calls, and OCR review invalidation.

45 checks initially passed; an additional comma-decimal regression then exposed an unapplied normalization edit and was corrected. Final unit suite: 46 passing checks. Initial browser suite after new controls: 11 pass, two paid-free-provider tests skipped by default and run separately against production. Transport fixture tests are not presented as live AI evidence.

Fifteen authored fictional cases were frozen before live evaluation. Initial run: 11/15 met regex smoke expectations. One false negative was the harness rejecting the correct phrase not a mandatory; original corpus and run are preserved. A real validator bug mistook modal may for May; fixed and regression tested. An exception was correctly withheld because its numeric conditions lacked their own citation. One supersession request timed out.

Second full paced run: 14/15 met expectations; the exception was still withheld. Direct fictional-response diagnosis showed conditions cited only the short nonautomatic-approval sentence. Added conditionCitations and a required generation field; the targeted exception regression returned HTTP 200, correct nonautomatic answer, its own conditional evidence, and reviewed from the optional real-model verification pass. See reliability-initial-run.json, reliability-live-results.json and targeted-verification-live.json. This sequence is not a claim of a single perfect 15-case run or general accuracy. No selective retries are hidden.

Human student usability and independent Hindi review have NOT been performed. USER_VALIDATION_TASK_PACK.md is a prepared protocol only. Keep synthetic/transport, actual-provider and independent human evidence distinct.

Final delivery checks: 46 unit tests; 11 local browser tests; production PDF/three-question/comparison passed in 33.8 seconds after a duplicate-filename selector was scoped to the review panel; production photo/OCR/AI passed in 10.6 seconds; public optional verification returned HTTP 200 with reviewed and the nonautomatic-exception answer. Initial duplicate-selector failure was a harness issue introduced by the new scope card; no product failure was concealed. Final deployment: d55cc27a-cb71-4af6-b3b0-724e851add47. Mobile scope screen: zero horizontal document overflow and no page errors. Independent human review remains pending.

Integrity note: the second paced run occurred during staged development; condition-specific citation handling was added after its exception case had been withheld. It is development evidence across interim code, not a frozen-build benchmark. The post-fix targeted and final deployed browser checks are recorded separately.

Reliability demo: 2:30.45, refreshed against the actual deployed model/UI; complete video and audio decode succeed; scope/source/answer frames inspected. File updated at the existing public Drive URL. No paid service or hackathon submission was performed.

Final boundary audit added two regressions: chat cannot bypass a detected scope mismatch, and comparisons cannot send unreviewed OCR via the original-document field. 48 unit checks and build pass; final release 2826b2a8-7194-4b29-8e16-490d634969d6. Actual public requests for both invalid cases return 400 before model use. The preceding real-model/browser flows exercise the unchanged accepted paths. Demo is public with matching local/Drive MD5 and anyone-reader permission.

## Judge-style bug audit

See JUDGE_AUDIT.md for the new baseline-failing regression tests, code-inspection findings and fixes. Final unit suite: 59 pass. Browser suite: 15 pass, two actual-provider tests skipped by default and separately enabled against production; both passed (33.3s PDF/three questions/comparison; 16.9s photo/OCR/AI). New tests cover stale results after edits/clear, reset consent, malformed PDFs, cancellable local reading, empty evidence, date recombination, comparison quantities, source/card identifier collisions, calendar UID collisions and bare CR escaping. Mobile inline-quotation fixture has zero document overflow and is labelled simulated response.

Fresh 20-page/37,767-character public payload: HTTP 200, 18,724ms. This is not a CPU profile or general accuracy estimate. Latest build: 0bd84ec6-412e-4a55-a2a7-222804f8ee15. No demo production or hackathon submission was performed.

Patched-build optional source review: HTTP 200/reviewed, recorded in evaluation/judge-public-verification.json. No model mock was used for that request.

## Deep refinement release — 12 December 2026 IST

75 unit checks and 22 non-live browser checks pass. The frozen 15-case candidate met 15 predefined expectations (13 answers, two expected scope blocks) in a single paced run; raw results are separate in evaluation/reliability-deep-live-results.json. This is not 100% semantic accuracy or independent language review. Three controlled validation counterexamples now have rejection regressions. A real AND false rejection was diagnosed using stored fictional output and corrected; both unchanged stored outputs pass offline revalidation. See WORK_LEDGER.md for initial failures, correction, public checks and final deployment. Student/Hindi sessions remain pending; no demo or submission work was performed.

Final public release verification: both real provider flows passed on aef6d15d-a298-40fe-851b-14220b57b0c7: PDF/three questions/comparison 21.4 seconds; photo/OCR/analysis 19.9 seconds. Nine targeted public checks passed. Summary artifact: evaluation/refinement-final-verification.json. No demo work or submission; human reviews remain pending.

## Failure resolution — 13 December 2026 IST

Known Kesar/Aster blockers are resolved on the unchanged fixtures. Latest public run: evaluation/unfamiliar-judge-resolved.json. All seven real operations returned 200, with no page errors. Eleven result checks in evaluation/failure-resolution-checks.json pass: amount/date, optional progress report, conditional repayment with no invented calendar date, OR evidence, nonautomatic exception, unknown payment date, revised deadline, zero fabricated information-letter tasks and Aster image facts/date. Kesar contains seven interpreted actions; none of the three analyses needed fallback review tasks in this run.

Root cause and fix: the model sometimes concatenated noncontiguous real source sentences into one citation. The resolver splits these only if every sentence independently matches the same identified source page exactly. Invented wording, wrong pages and unsupported numerical/meaning claims remain rejected. The validation suite covers these distinctions. Single-sentence misquotes are not fuzzily repaired.

Coverage repair remains bounded to two model attempts. If a grounded result still has unmapped source clauses, code adds explicitly labeled source-review tasks preserving original quotations, rather than inventing instructions or discarding all useful supported output. These tasks retain unresolved status in source coverage, receive no calendar date, and are not claims of interpreted compliance. Model-supplied origin labels are removed. Quotes are bounded to the existing size limit. The review-task display was also moved outside the optional condition wrapper so it is visible even without a condition field; an actual browser regression caught this issue.

Validation: 90 unit checks; 23 non-live browser checks; one additional targeted public display check; seven real public operations plus eleven stored-result assertions. Build and formatting pass. Final deployment 784cd286-5525-4b3a-8bbd-c8abdea86400. The seven-operation run exercised the same backend immediately before the final frontend-only review-label display fix; that final display passed the public targeted check. All prior failures are retained. These finite results do not prove general model accuracy or independent Hindi quality.

Remaining before submission: final current demo under three minutes with synchronized narration/captions (only when requested); final public-link/README/description/quota checks; explicit submission authorization. Actual student/Hindi review and real-camera testing remain recommended and pending. No paid services were enabled, no demo was generated and no project was submitted.

## Senior tester closure — 13 December 2026 IST

All eleven interactive audit findings were addressed and deployed. The final release passed 108 unit tests, 27 public browser regressions, a five-operation real AI PDF/update/rebuild flow, seven unfamiliar real API operations and eleven fixture-specific content assertions. All 17 checked public links and five keyboard/reflow checks passed. Earlier failed numerical/citation outputs, an invalid IF/THEN-as-AND repayment output, and a provider timeout were retained rather than counted as passes. See [SENIOR_TESTER_FIX_VERIFICATION.md](SENIOR_TESTER_FIX_VERIFICATION.md) and `evaluation/senior-fixes/verification-summary.json` for scope, artifacts and deployment identity.

Analysis uses at most two general attempts plus one coverage-only repair when a validated base exists. Short model source aliases are restored before validation; only exact or typography-equivalent source wording can be recovered, without adding/deleting words or negations. IF/THEN duties are represented as condition/action, not invented AND groups. One initial provider-fetch timeout may be retried, while repeated timeouts and quota exhaustion remain bounded. Unsupported outputs are never accepted to manufacture success.

Independent student/Hindi reviews and a physical-camera test remain deferred. No new demo, audio/captions or submission was created. The user requested a normal laptop shutdown after completion and saved work.
