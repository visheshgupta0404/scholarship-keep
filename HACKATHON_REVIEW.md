# Scholarship Keep: judge review

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

Reviewed 12 December 2026 IST against the live official pages:
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/problems/3
- https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/rules

## Verdict

The product fits PS-03 and implements all seven technical must-haves. The statement explicitly encourages one document type and reader; public scholarship renewal notices for Indian college students are an appropriate focus. This is a credible, differentiated entry, not a proven winner. Competitor quality and actual judges' decisions are unknown. The entry remains intentionally unsubmitted.

## Seven must-haves

| Official requirement | Implementation and current evidence | Limits |
| --- | --- | --- |
| PDF/photo input, at least two pages | Real two-page PDF browser test; printed-page PNG -> local OCR -> real deployed AI, HTTP 200 | Image is synthetic printed text, not a real camera capture; handwriting not guaranteed |
| Plain-language summary in two languages | English/Hindi summaries; production language switch; short-action prompt | No independent Hindi-language reviewer or reading-level study |
| Deadlines, amounts, obligations, consequences | Fact cards, requirements, conditional evidence, consequence fields; explicit date checks and source-linked numeric checks | Source matching cannot prove interpretation or completeness |
| Tickable next steps | User completion states with progress, opt-in restore/clear, no eligibility claim | No institution-side status or automatic reminders |
| Document-grounded follow-up questions | Three real production questions: tuition coverage, nonautomatic medical exception, unstated payment date; quotations for supported answers | Strict quotation failures can withhold answers; finite evaluation |
| Risky terms with reasons | AI warnings plus four literal source-rule supplements; photo omission found and fixed; quotes preserved | Literal supplements recognise specific English wording, not all risky terms; disabled with revisions to avoid reviving old rules |
| Advice limits and escalation | Visible disclaimer and scholarship-office/professional guidance; editable clarification draft | App cannot approve or adjudicate a policy |

## Bonuses

| Bonus | Status |
| --- | --- |
| Read-aloud | Browser/device matching voice, stop control, language-change cancellation; unavailable voice clearly disabled. Control/lifecycle test uses a simulated speech API; audible quality is not certified across devices. |
| Calendar | Full-day .ics with only explicit unambiguous dates; multiple alternatives/ranges blocked. |
| Version comparison | Original/new evidence, scope/conflict states, result persistence, explicit reviewed rebuild; actual rebuilt date 22 January rather than 15 January. |
| Simple mode | One direct action at a time with conditions, evidence, deadline and warnings retained. Does not claim measured low-literacy suitability. |

## Judging priorities and candid assessment

| Criterion | Weight | Evidence and remaining opportunity |
| --- | --- | --- |
| It works | 30% | Live model, public app, public repo, public video, PDF/photo paths, responsive interface, preserved workspace on failure. Free quota remains a shared resource, not guaranteed capacity. |
| Use of AI | 25% | Genuine bilingual document interpretation, quoted Q&A, version comparison; bounded repair, numerical checks, uncertainty and explicit risk rules. Source-review ledger exposes unlinked passages. Semantic omissions remain possible. |
| Engineering | 20% | Typed boundaries, browser-side extraction, bounded Worker requests, server secret, reproducible fixtures, meaningful unit/browser checks, progressive event-window commits. Broader load/CPU profiling remains unmeasured. |
| Usefulness | 15% | Renewal-specific clause -> action -> evidence -> date -> checklist workflow, with notice changes and clarification. Weakest evidence: no observed real scholarship-applicant usability trial or validated time saving. |
| Demo | 10% | Real deployed AI capture, source page, Hindi, uncertainty, comparison and exports; public video under three minutes. Synthetic narration disclosed. |

## Rule fit and submission readiness

- Solo attribution and coding-assistant disclosure are present. No collaborator agents were used in this refinement. User eligibility/registration details are self-reported, not independently certified by this code audit.
- Repository commit timestamps begin 12 December 2026 at 00:47 IST, inside the official build window (11 December 21:00 to 13 December 21:00 IST). Commit timestamps are supporting evidence, not proof of originality by themselves.
- README lists stack, AI use, local setup, fixtures, privacy limits and test limitations. Public/fictional demonstration data only; no API key in tracked sources.
- Public repo, app, demo and prepared description exist. Choose AI for local communities when eventually submitting. **Do not submit until the user explicitly requests it again.**
- Deadline: 13 December 2026 at 21:00 IST. Keep public links working through results on 20 December 2026. No paid service was enabled by this refinement.

## What would most improve competitiveness next

1. Have 3-5 actual scholarship applicants try a fictional policy without coaching. Record consented anonymous task outcomes: identify both thresholds, explain the exception, locate supporting source, and handle an unstated payment date. Do not fabricate testimonials or upload personal records.
2. Have an English/Hindi reviewer check the summaries, conditional rules and warning language on several unfamiliar public/fictional policies. Add failures to evaluation, then fix the actual causes.
3. Build a small manually reviewed corpus with OR alternatives, conflicting cycles, scanned pages, missing years and superseding notices. Current tests establish working examples, not a population accuracy percentage.

Do not spend the remaining event window adding unrelated agents, social features or dashboards. The highest-value next evidence is reliable completion and user comprehension, rather than a longer feature list.

## Reliability upgrade follow-through

All six engineering upgrades are implemented. See UPGRADE_IMPLEMENTATION_PROMPT.md and UPGRADE_PROGRESS.md. Typed chat/conditional citations now receive their own numeric/date checks; optional one-call model review fails closed; logical groups are shared across output modes; all substantive passages have transparent suggested/manual review labels; detected cross-scheme/cycle merging is blocked; flagged OCR pages need reader confirmation.

Final automated evidence: 48 unit checks, 11 local browser checks, successful deployed PDF/three-question/comparison and photo/OCR/AI tests, and a real public optional source review. Fifteen unfamiliar fictional cases and two full paced runs are preserved, including errors and the later targeted exception fix. Exact quotations, numeric agreement and another model review still do not prove semantic completeness.

The strongest remaining external evidence is unchanged: actual students completing the tasks and an independent bilingual reviewer. USER_VALIDATION_TASK_PACK.md is a protocol, not a completed study. The entry remains unsubmitted.

## Latest judge audit

See JUDGE_AUDIT.md for ten grouped correctness/lifecycle/export findings, reproduced regressions, fixes and limits. Current checks: 59 unit tests, 15 non-live browser checks, both real deployed PDF/photo flows, actual optional source review and a successful 20-page synthetic payload. Quotes are now visible inline. The latest user instruction defers all further demo production; final captions and narration are pending, and the entry remains unsubmitted.

## Deep refinement checkpoint

See WORK_LEDGER.md for current implementation and tests. Confirmed validator gaps now have rejection regressions; source completeness remains a reader-review task, not a certainty claim. Mixed PDF image recovery, checklist impact/history, quota countdown and evidence export strengthen the renewal workflow. The frozen candidate met 15 authored expectations, including two correct scope blocks, without establishing general accuracy. Final release aef6d15d-a298-40fe-851b-14220b57b0c7; human review and final captioned/narrated demo remain pending. Entry unsubmitted.
