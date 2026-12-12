# Evaluation evidence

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
