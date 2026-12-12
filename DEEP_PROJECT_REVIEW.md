# Deep project review — 12 December 2026

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

## Verdict and scope

Scholarship Keep has the core scope and a useful renewal workflow. Its strongest differentiation is turning a renewal policy into actions with evidence, exceptions, deadlines and update impact. The largest remaining risk is whether those actions faithfully and completely represent an unfamiliar policy. More screens will not resolve that risk.

This review freshly inspected validation, source classification, OCR routing and Worker generation code; reviewed stored live diagnostics; retrieved the official PS-03 statement and judging criteria; and ran three controlled validator probes. It is not a fresh full-browser audit, independent Hindi review or estimate of winning probability. No deployment or submission was made by this analysis.

Official references:
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/problems/3
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026

The official statement encourages depth on one document/reader type. Works and AI account for 55% together; engineering is 20%, usefulness 15%, demo 10%. All improvements below are compatible with the existing free setup; they may consume additional free quota if optional extra inference is enabled. Free capacity remains finite.

## Confirmed findings

### 1. Exact quotations do not establish meaning — highest priority

`shared/grounding.ts` checks quotations, numbers and selected logical markers. A direct probe changed a summary to claim the annual award is NOT INR 40,000, while citing the genuine positive coverage statement. Validation accepted it. This is a demonstrated validator gap, not an observed provider hallucination.

Change: represent high-risk facts/conditions as typed atomic claims tied to clause IDs: amount/currency/period, comparator and value, mandatory/optional status, logical operator, exception bounds and approval status. Generate bilingual presentation from these records. Apply narrow deterministic contradiction checks for supported forms, and use a bounded semantic review for residual ambiguity. A second model is another signal, not proof. Preserve an explicit needs-review state.

Acceptance: reverse negation, mandatory/optional, above/below, at-least/greater-than and approval phrases in fixtures. None should be displayed as a checked instruction without the contradiction being rejected or flagged. Keep genuine paraphrases and correct Hindi numeric forms working. Unsupported syntax must remain review-needed, not be guessed.

### 2. AND/OR evidence is too broad

A probe attached “submit a passport” and “submit bank statements” to the real coverage quote. That quote contains an unrelated “and” in its expense list, satisfying the current group-level AND-marker check. The items were accepted even though the source requires neither document.

Change: every group item gets its own supporting span/claim ID, while the group retains the quote establishing their relationship. Check each item's evidence, not just whether some AND/OR exists in a large quote. Avoid making lexical overlap the final authority: paraphrases and Hindi need meaning-aware handling. Explicitly instruct generation not to create all/any groups with one item, and include the concrete failing group in bounded repair feedback. Never relax source checking to increase success rate.

Acceptance: unrelated conjunctions, document substitutions, reordered alternatives and an exception with missing written approval are caught. Real AND/OR alternatives remain usable.

### 3. Completeness is not validated

The validator accepted the sample analysis with an empty requirements array. The schema permits zero, which is valid for some documents, but no source-aware completeness decision exists. Existing passage classifications are helpful and should be extended, not rebuilt. They use quote overlap and keyword hints; those do not prove a clause's full meaning has been extracted.

Change: assign stable IDs to meaningful source clauses before generation. Require each clause to be mapped to action, warning, background or unresolved, with a reason and output IDs. Flag likely-obligation clauses left unresolved in a visible review queue. A source clause with no actions is not automatically an error; it must have a defensible classification. Show a review-needed state rather than “100% correct.” Do not silently label a sentence covered because one small part is cited.

Acceptance: removing the deadline, disclosure, conditional proof or exception from an output creates an unresolved item. Background-only text does not fabricate requirements. A long quote cannot cover unrelated obligations merely by containing their paragraph.

### 4. Actual live-generation reliability is still variable

Five recent diagnostic analyses produced three HTTP 200 results and two evidence-validation rejections. This is not an accuracy or success-rate benchmark. It demonstrates that a judge may encounter a safe refusal even on the known fixture. The HTTP-message issue is fixed; the underlying model-structure variability remains.

Change: record privacy-safe failure categories and repair counts for authored evaluations. Separate extraction from presentation within the same model output, so one authoritative condition record drives both languages and all views. Tighten output instructions using actual failure examples. If a second extraction/review stage is tried, compare its benefit against free-call cost and latency before keeping it. Keep existing two-attempt bounds.

Acceptance: freeze a diverse corpus before changing prompts; run baseline and candidate under the same conditions, retain failures and report counts. Judge correctness and completeness manually for a held-out subset. Do not tune only to Udaya or claim population accuracy.

### 5. Mixed PDF pages can skip OCR

`src/documents.ts` chooses OCR only when extracted non-whitespace text is shorter than 30 characters. A scanned policy page with a searchable header/footer longer than that can pass the threshold while its image-only conditions are absent. This is a code-path risk; a matching mixed-page fixture was not executed in this review.

Change: add a fixture with a text header and raster body. Detect suspiciously sparse text/image-dominant pages and offer a per-page “read page image instead” fallback. Show the page preview next to extracted text. Replace the page transcription after review instead of naively merging duplicate text. Preserve cancellation and page/character/OCR limits. Bound rendered pixel dimensions with an explicit quality warning; do not silently downscale small numerals.

Acceptance: recover the body deadline/exception from the mixed page; keep normal searchable PDFs fast; confirm replacement invalidates old analysis, consent and review state.

### 6. Human usefulness and Hindi correctness remain unproven

Ready checklists are a protocol, not validation. A fluent reviewer must compare each language against sources, particularly inclusive/exclusive bounds and permission versus obligation. User chose to arrange reviewers later.

Change: use the existing student and Hindi checklists, collect anonymous observations, fix actual misunderstandings and retest. No extra platform is needed. Keep results separate from automated pass counts.

## Best differentiating feature after correctness work

Add an **update impact on my checklist** view to the existing comparison flow:

- Explain which old tasks are affected by each changed clause.
- Keep prior work as historical state; label affected steps “review again.”
- Offer a suggested task mapping with before/after evidence and explicit user confirmation.
- Preserve separate actions and dates when scope is uncertain; do not carry completion into a materially changed requirement automatically.
- Distinguish a downloaded calendar event from any later change: exporting a new .ics cannot guarantee all calendar clients update or delete an old event.

This extends a real return-use case: “A new notice arrived. What do I need to revisit?” It uses existing documents, comparison and checklist state, without another service. It should follow reliable clause mapping; matching task titles alone would be unsafe.

## Additional engineering and experience improvements

1. **Precise trust wording.** Distinguish quotation found, deterministic checks passed, extra AI review completed and reader reviewed. Never use one badge to imply all are true. Surface unresolved high-risk clauses near the plan, not only deep in source review.
2. **Quota-aware recovery.** Honor Retry-After with a visible countdown where supplied; preserve drafts; prevent double clicks; make manual source/checklist access available during quota errors. Do not substitute authored output for a live failure. Same-session caching may use an exact source fingerprint plus mode/model/schema version; no shared cache of personal text by default.
3. **Focus and keyboard audit.** Test file-input recovery, source drawer focus return, escape behavior, tab order, visible focus, readable status announcements and zoom. These are proposed checks, not confirmed accessibility failures.
4. **App state maintainability.** Separate upload/review, analysis, chat and comparison controllers using explicit lifecycle states and shared cancellation ownership. Extract pure panels incrementally. Preserve the existing stale-result tests; a large state rewrite before submission is unnecessary.
5. **Evidence packet.** Extend the current export with policy identity/cycle, source clauses, unresolved questions, dates and reviewed actions. Exclude original files by default and explain that exported text can contain sensitive material. Do not label it an official compliance certificate.

## Build order and stop conditions

| Order | Deliverable | Why first | Completion gate |
|---|---|---|---|
| 1 | Preserve semantic failure fixtures and strengthen item evidence | Directly reproduced correctness gaps | No unchecked acceptance of the controlled counterexamples; valid paraphrase regressions pass |
| 2 | Clause mapping and unresolved obligation review | Missing an action can be as harmful as inventing one | Omitted deadline/disclosure/exception triggers review |
| 3 | Mixed-page OCR recovery | Missing text undermines every downstream check | Header-plus-image fixture recovers source body safely |
| 4 | Frozen comparative model evaluation | Measures whether changes help unfamiliar policies | Baseline/candidate counts, failures and manually reviewed examples retained |
| 5 | Update-to-checklist impact | Best distinctive product improvement | User-confirmed affected-task mapping with before/after evidence |
| 6 | Human sessions, accessibility checks and final demo later | Establish comprehension and explain value | Actual observations; final captioned/narrated demo only when requested |

Keep a releasable build after each step. Do not add accounts, payments, a vector database, automatic eligibility scores, more languages or autonomous applications simply to expand the feature list. Current source limits make a new retrieval system an unproven benefit. Do not spend more time chasing CPU traces unless an actual performance symptom appears.

## Positioning

Suggested concrete value proposition: “Turn scholarship renewal rules into a source-linked action plan, preserve exception conditions, and see what a revised notice changes.”

The product is promising and aligned with PS-03. Meeting the checklist and passing software tests do not establish semantic accuracy, user benefit or a winning score. The next strongest improvement is trustworthy completeness on unfamiliar policies, followed by the distinctive update-impact workflow.

## Follow-through

The findings above describe the pre-refinement review. WORK_LEDGER.md maps them to implemented safeguards, OCR recovery, update impact, exports and tests. The three controlled counterexamples now have rejection regressions. These changes do not establish universal semantic entailment or independent Hindi correctness; the ledger preserves those limits rather than claiming the entire class of possible model errors is solved.
