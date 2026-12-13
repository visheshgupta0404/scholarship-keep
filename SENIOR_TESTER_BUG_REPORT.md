# Senior tester walkthrough — original bug list

> Follow-up: fixes and regression evidence are tracked in [SENIOR_TESTER_FIX_VERIFICATION.md](SENIOR_TESTER_FIX_VERIFICATION.md). The findings below preserve the original audit, not current release status.

Date: 13 December 2026 IST. Target: https://scholarship-keep.visheshg990.workers.dev/ (latest known deployment 13476689-6d31-400a-8a61-64f66ce24b6d).

## Verdict

**11 open findings: 7 P1 and 4 P2.** This was an interactive expert walkthrough using the actual browser controls, not a new independent student study. It found content/usability gaps that earlier passing software tests did not cover. No app code was changed, no fixes deployed, no demo created and no submission made in this audit. Findings describe this bounded session, not every possible input or device.

P1: fix before relying on the product's main workflow/demo claims. P2: material usability/data-quality issue, next priority. No secret exposure or destructive loss of the original uploaded files was observed.

## Test method and evidence

Used the native browser accessibility tree and screenshots, starting at the default narrow view, then a 1365×900 desktop view and resetting the viewport at the end. Used only fictional documents. Exercised the prewritten sample and a fresh real-model analysis of the two-page Udaya PDF. Asked two real questions, ran actual notice comparison, and attempted an actual reviewed rebuild. Did not rerun failed inference until a pass appeared.

The browser downloaded the actual evidence JSON and ICS. Copies are in `evaluation/manual-style-audit/live-plan-evidence.json` and `live-calendar.ics`. The derived `live-plan-observations.json` records the missing form action alongside the existing quoted form-submission rule. Browser observations below were read directly from the live UI. App source was inspected afterward to confirm presentation/state causes. Model-dependent findings may vary on a new run; saved output preserves this run.

## P1 findings

### B01 — Simple mode drops critical numeric rules

**Reproduce:** Explore fictional sample → Hindi → Simple view → first academic step, then attendance step. Full Requirements states at least 7.5 CGPA and normal attendance at least 75%. The first simplified step says to check the stated threshold but never displays 7.5. The second shows the 70–below-75 exception, but not the normal at-least-75 rule. English uses the same fields.

**Expected:** simplified presentation retains every applicable numeric rule without forcing a source click or exit from simple mode. **Cause:** `ReadingTools.tsx` renders/speaks action, condition, optional logic and evidence but omits explanation; the sample stores the thresholds in explanation and has no structured logic groups. **Fix gate:** assert actual thresholds and exception boundaries remain visible for legacy/no-logic records in both languages. Check the speech text too; actual audible speech was not tested here.

### B02 — Checklist hides conditions, task type, deadline and consequences

**Reproduce:** open My checklist on the fresh live plan. Medical exception shows certificate/approval but does not display its actual condition, attendance from 70 to below 75. The task 'Submit required documents' has deadline 15 January 2027 and a late-submission consequence in the exported data, but neither is displayed on its checklist row. Required/conditional/recommended task types are not labeled there. Some other actions happen to repeat their own dates; that does not fix the missing-field rendering.

**Expected:** checklist rows show applicable conditions, optional/conditional status, stated due date and consequence independently of whether model action text repeats them. **Cause:** the checklist block in `App.tsx` renders title/action/logic/evidence/source links, excluding these fields. **Fix gate:** use the saved live packet plus a recommended task whose action is 'Submit a progress report'; confirm nothing makes that optional action look mandatory.

### B03 — Linked quotation can hide a missing renewal-form action

**Reproduce:** upload the supplied two-page PDF and analyse it. This live result contained academic standards, proof upload, medical exception, award declaration and a duplicate review task. No interpreted action told the reader to submit the renewal form. The proof-upload action cited the exact sentence that requires the form, so quotation linkage could treat the clause as covered.

**Evidence:** `live-plan-observations.json` has `hasRenewalFormAction:false` and `hasRenewalFormSource:true`. The calendar's title is 'Submit required documents'; its description quotes the form rule without putting it into the action.

**Expected:** explicitly include the mandatory form-submission action, with its due date and consequence. **Cause:** coverage checks source overlap rather than whether all independently actionable instructions are represented. **Fix gate:** reject or flag this saved counterexample as missing an action; do not infer completeness just from a longer quotation. This is model-dependent but actually occurred in this session.

### B04 — Broad document-list answer omits the renewal form

**Reproduce:** on that live plan, click 'Which documents do I need?'. Actual answer listed transcript and signed attendance certificate, then conditional medical certificate/written approval. It omitted the renewal form explicitly required on page 2.

**Expected:** a broad requirements list covers all relevant pages and separates mandatory versus conditional items. **Impact:** every sentence can be source-supported while the answer is materially incomplete. **Fix gate:** a frozen broad-list question must include the form as well as evidence documents; quotation matching alone is insufficient. This is separate from B03's analysis/checklist coverage path, though both involve completeness.

### B05 — Standard reviewed rebuild still fails intermittently

**Reproduce observed:** upload the supplied revised notice → review consent → actual comparison correctly showed 15 January → 22 January 2027 → acknowledge checklist impact → Review documents and rebuild → consent again → Build. The app showed 'The AI result could not be verified against the source after one repair attempt.' The new plan did not appear.

**Expected:** supported official sample update reliably produces a validated revised plan, or provides useful recovery. **Scope:** one failed attempt observed here; inference is nondeterministic. The native walkthrough did not capture raw rejected model output or network status; the failure message was visible. Do not call this a diagnosed transport bug or fabricate its exact validation cause. **Fix gate:** capture privacy-safe failure categories, identify the failing rule/output and regress it; retain strict evidence checks and bounded retries.

### B06 — Rebuild failure leaves no usable active-plan rollback

**Reproduce:** continue B05. My checklist shows 'Start with the source' rather than editable old tasks. The earlier checklist exists only as read-only historical text, with no restore/rollback action. The original working plan had already been cleared when entering rebuild.

**Expected:** stage a pending update and preserve the active working plan until replacement succeeds, or provide explicit safe rollback. Warn that an older deadline may be superseded; do not silently reactivate stale instructions. **Cause:** `App.tsx` onRebuild sets analysis to null and clears statuses before new inference; `ChecklistHistory` only displays historical rows. **Impact:** loss of active workflow, not proven destruction of original documents. **Fix gate:** inject generation failure after preparing an update and demonstrate continued access to the prior usable plan or an explicit recovery choice.

### B07 — Hindi mode leaves essential workflow and privacy text in English

**Reproduce:** select Hindi, then Documents, My checklist, Compare update and exports. The data-use consent checkbox, unpaid-provider disclosure, build/review controls, task-status choices, many requirement labels, advice disclaimer and export guidance remain English. Source-review navigation also includes English controls.

**Expected:** selected language covers essential controls, permission/privacy explanations and task meaning. Original source quotations should remain verbatim and are not this bug. **Impact:** a Hindi-only reader cannot consistently complete the advertised workflow or read the processing disclosure. **Fix gate:** a Hindi-only path from upload through consent, review, checklist, update and clear; separately obtain fluent human wording review. No real Hindi-only student was tested here.

## P2 findings

### B08 — Mobile users cannot enable local saving

**Reproduce:** in the default narrow/mobile view, no 'Save text and plan on this device' switch exists. At desktop width, the switch appears in the sidebar. **Cause:** `app.css` hides `.sidebar-bottom` at max-width 720px and provides no mobile counterpart for this control. **Expected:** accessible mobile saving/settings control, still off by default. Save/restore itself passed on desktop, retaining 1/5 marked complete after reload.

### B09 — Duplicate unresolved task for already modeled medical evidence

**Observed:** the live plan had a medical-exception task specifying both the medical certificate and written office approval, with the attendance condition. A separate generated review task then called the same medical certificate/written-approval requirement unresolved merely because another source sentence restated it.

**Expected:** retain genuine unresolved clauses, but recognize supported equivalent restatements under the same scope. **Impact:** false alarms add work/progress items while the real form omission in B03 is missed. **Fix gate:** frozen duplicate-clause fixture produces one substantive task; genuinely additional conditions still remain unresolved. This must not become blanket suppression of similar-looking warnings.

### B10 — Clarification draft copies internal app-status prose

**Reproduce:** on a plan with a source-review task, Prepare clarification draft. It included the bullet: 'Some source clauses remain unresolved. Source-review tasks preserve the original wording; they do not certify completeness.' It did not turn the actual unresolved clause into a concrete question for the office.

**Expected:** draft understandable questions and, where relevant, include the precise clause being clarified. Keep internal coverage warnings out of outward-facing message templates. **Cause:** `ExportPanel.prepare()` copies all `analysis.missing` strings, including the code-generated status message. Editing/copying worked, and the app sent nothing.

### B11 — Sample labels normal attendance as a conditional task

**Reproduce:** sample → Requirements → 'Check attendance and the exception'. The card combines the normal mandatory 75% attendance rule and the optional exception procedure, but its obligation label is conditional.

**Expected:** required base attendance and conditional exception request are distinct, or the combined card preserves the two different modalities explicitly. **Cause:** `shared/sample.ts` `r-attendance` has obligation conditional. **Fix gate:** sample, checklist, simple mode and print agree on which part applies to everyone and which applies only to exception requests.

## Coverage and passes

| Area | Result in this walkthrough |
|---|---|
| Landing, sample-vs-live labeling | Pass; clearly labeled prewritten example, live result separately labeled |
| Two-page PDF input and editable extraction | Pass on provided fictional PDF |
| Text review and consent gating | Pass in English; Hindi localization issue B07 |
| Full English/Hindi content | Main interpreted content switches; essential UI translation incomplete |
| Simple mode | Navigates and retains warning area; B01 |
| Checklist and statuses | Counter/checkbox updates work; B02/B11 |
| Local save, reload, restore | Desktop pass with 1/5 progress retained; mobile B08 |
| Real follow-up questions | Unknown payment date correctly stayed unknown; broad document list B04 |
| Original source and quotations | Source controls available; exported quotations retained; no invented date observed |
| Actual revision comparison | Correctly showed explicit same-scope 15→22 January change and before/after evidence |
| Rebuild confirmation and history | Confirmation/second consent work; generation B05 and rollback B06 |
| ICS download | Actual file downloaded, valid all-day 15 January event; content inherits B03's incomplete action |
| Evidence JSON | Actual export downloaded and inspected; preserves the problematic generated data for reproduction |
| Clarification edit and copy | Pass, copy-success feedback explicitly says nothing sent; template B10 |
| Voice support | Hindi voice unavailable in this browser and correctly disabled; not an app bug by itself. Audible output not certified |
| Mobile/zoom | Mobile control availability inspected; prior zoom fix was not freshly re-audited here |
| Invalid uploads, OCR cancellation, quota/timeout, clearing | Earlier automated evidence exists; not all re-executed in this native walkthrough |
| Print/PDF system dialog, calendar import | Not performed in an external print/calendar app; ICS contents inspected only |
| Real phone camera, assistive technology, independent students/Hindi reviewer | Not available/performed; expert inspection is not a substitute for those measurements |

## Additional usability concern, not counted as a bug

Source review showed 17 pending passages for the sample and 20 for this live result. Many entries can be headings/background rather than new obligations. Consider prioritizing actionable/unresolved risk separately so readers do not need to triage all passages equally. Do not relabel everything background just to reduce the count.

## Recommended order

First B03/B04 (complete actions and answers), B02/B01 (preserve meaning in the working views), B05/B06 (reliable transactional updates), B07 (usable Hindi flow). Then B08–B11. Add regression assertions about what the user reads and must do; passing source-reference or API-status checks alone cannot establish these behaviors.

Only audit documents and fictional evidence were written in this turn. No source fixes or deployments were made. Existing demo/submission holds remain.
