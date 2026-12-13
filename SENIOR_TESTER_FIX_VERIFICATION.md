# Senior tester fixes and verification

13 December 2026 IST. Public app: https://scholarship-keep.visheshg990.workers.dev/

This follows the eleven findings in [the original audit](SENIOR_TESTER_BUG_REPORT.md). All eleven have implementation changes and regression coverage. Final deployed-run results are recorded below. No paid services were introduced. No demo, narration, captions, hackathon submission or messages to reviewers were created or sent.

## What changed, in order

| Finding | Concrete fix | Regression evidence |
|---|---|---|
| B01: missing numeric rules in simple mode | Render and speak the explanation as well as action/condition/logic. Legacy records without logic retain their thresholds. | English/Hindi simple-mode checks; simulated speech text includes 7.5. |
| B02: checklist hides task meaning | Render required/conditional/optional labels, explanation, condition, due date and consequence independently of action wording. | Conditional 70–below75 task, deadline/consequence and a recommended task with imperative action wording. |
| B03: form omitted despite citation | Named-object coverage checks require a renewal/application form in interpreted action text. Quotation presence alone cannot cover it. Missing actions receive bounded repair or an explicitly unresolved source-review task. | Original saved live counterexample and partial-upload fixture both expose the missing form. Real flow checks interpreted action or visible unresolved source clause. |
| B04: incomplete document Q&A | Broad lists inspect all pages. Missing named forms/proof trigger repair; still-incomplete answers become uncertain. A server-derived verbatim document-instruction inventory remains visible, with quotations validated in the client. If both AI attempts fail, the answer explicitly stays uncertain and shows only source instructions; rejected generated claims are discarded. | Incomplete mocked answer stays uncertain and retains the form quote; real answer and rendered inventory checked. |
| B05: unreliable rebuild/repair | Repair receives failed output and safe validation paths. A valid but incomplete analysis is preserved; coverage repair returns only missing requirements, which are merged and revalidated. A failed additive repair retains the valid base plus clearly unresolved source clauses. At most two general attempts; only a validated base can receive one final coverage-only repair, for at most three free-quota generation calls. Literal years and absence statements cannot become invented numbers. One initial provider-fetch timeout can be retried within this budget; repeated timeouts stop and quota errors are not blindly retried. A captured conditional repayment failure demonstrated that IF/THEN must use condition/action rather than an unsupported AND group; generation and repair instructions now explicitly preserve that distinction. | Frozen schema-repair test, focused-addition test, real original-to-revised rebuild. No factual claim validator was relaxed. Source references sent to the model are short stable aliases and are restored to original IDs before validation. Exact quotations can be relinked only to one uniquely matching supplied page. Case, smart-quote and dash typography can be recovered as an actual source substring on the already cited page, or on one unique source page; words and negations cannot be inserted or deleted. Ambiguous identity corrections and invented wording remain rejected. |
| B06: no active recovery | Preserve the earlier workspace, statuses and original preview references in a session rollback snapshot. Explicit return warns that dates/instructions may be superseded. Clear/replacement/success remove rollback. | Injected 422 after staging an update; restore old documents and checked task, then edit its status. Hindi recovery also exercised. |
| B07: Hindi essential UI incomplete | Add shared language context and translated consent, provider data-use disclosure, task fields/statuses, exports, source controls, comparisons, recovery and key errors. Source quotations stay verbatim. | Hindi path from document review to failed rebuild, explicit return and clear. Native browser inspection confirmed translated disclosure and checklist. |
| B08: mobile saving missing | Move the single save control into Device settings in the main workspace, available at desktop and mobile widths, off by default. | 390px save/reload/restore preserves completion. |
| B09: duplicate medical proof review | Recognize the narrow same-document medical evidence restatement only when the conditional task and its evidence support both named proofs. Added numbers or qualifiers remain unresolved. | Saved live counterexample; extra specialist/deadline clause is still flagged. |
| B10: internal prose in office draft | Stop inserting internal coverage status into missing facts. Filter legacy status wording and formulate a specific question with the actual unresolved quotation. | Draft contains a concrete clause question and excludes the internal status sentence. |
| B11: sample attendance mislabeled | Split normal mandatory attendance from conditional medical-exception request. The sample now has six tasks. | Required/conditional assertions plus checklist/simple/print coverage. |

## Additional issue caught during verification

Explicitly replaced numbered sections could reappear as unresolved old-date tasks. Numbered headings are now preserved when splitting source clauses. Only explicitly replaced sections under matching identity/cycle are excluded from missing-action detection and document inventories; unrelated updates do not disable coverage checks. Regression checks assert that 15 January does not return as a source-review task after the 22 January update.

The checklist navigation now has a stable accessible name; its progress badge remains visible. This prevents the count from obscuring the navigation label for assistive tooling.

## Verification results

Final deployment: `0985ffd7-81a5-40f0-9e56-7808c2a2480f`. **All eleven reported findings have fixes and passing targeted regressions.**

- Build/typecheck, formatting and deployment dry-run passed.
- **108 unit tests passed.**
- **27 browser regression tests passed against the public app.** These include explicitly simulated provider/quota failures; they are not 27 real-model evaluations.
- **12 actual public API operations passed:** the five-operation original PDF → document Q&A → unknown payment → notice comparison → rebuilt plan flow, plus seven unfamiliar policy/information/photo operations.
- **11 unfamiliar content checks passed**, including optional reports, OR alternatives, nonautomatic exceptions, conditional repayment with a relative period and no invented calendar date, no invented tasks in an informational letter, and OCR amount/date.
- Actual rebuilt calendar download contains **22 January 2027**, with no old 15 January event or obsolete old-date source-review task.
- **17 public asset/document/repository/provider links passed.**
- **5 accessibility/reflow checks passed**, covering keyboard source access, English/Hindi simulated 200 percent CSS zoom, 390px update layout and absence of runtime errors. This is not screen-reader certification.

Machine-readable summary: `evaluation/senior-fixes/verification-summary.json`. Real source-backed results: `real-flow-final.json`, `unfamiliar-final.json`, `unfamiliar-checks.json`, `rebuilt-calendar.ics`, `public-links.json` and saved screenshots. No demo or submission was made.

## Failed runs are retained

During this work, real runs rejected malformed numeric/citation outputs and one informational-letter result. These were not deleted or counted as passes. Earlier captured failures are retained as `real-flow-before-*.json` and `unfamiliar-before-*.json`, including a provider timeout. The invalid AND-group repayment output is retained as `repayment-invalid-logic.json` and has a regression that still rejects the bad group. Changes were made between reruns: focused additive repair, field-specific numeric feedback, safe uncertain source-only answers, and uniquely exact citation identity resolution. A later passing run is a regression observation, not a general model reliability estimate.

## Scope and limits

These are bounded expert and automated checks using fictional data, not a claim of universal accuracy. Completeness checks are conservative lexical guards, not general semantic proof. Unknown obligations may still need explicit source review. Unsupported, ambiguous or malformed model outputs can still be rejected; rejection is safer than inventing a result. The exact raw output from the original audit's failed rebuild was not captured, so its precise original validation cause cannot be asserted retrospectively.

Independent student usability feedback, fluent Hindi wording review, physical-camera capture and full screen-reader certification remain deferred. Actual audible speech on every device and calendar-app import were not certified. Browser download contents and simulated speech lifecycle were checked. The final narrated/captioned demo remains deferred; nothing has been submitted.
