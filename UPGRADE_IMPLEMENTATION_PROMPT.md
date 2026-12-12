# Scholarship Keep: autonomous staged reliability upgrade prompt

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

LATEST OVERRIDE: During judge audits, do not generate, narrate, encode or upload demo videos. Demo production is deferred until explicitly resumed at the final stage and must then include synchronized captions with narration. Do not submit the entry.

You are the lead engineer, product designer and QA reviewer working on the existing Scholarship Keep repository. Implement this plan in order, completing each stage and its tests before the next. Preserve existing working features. Do not submit, fill or publish a hackathon entry. Existing authorization permits code changes, tests, repository sync and updating the public app/demo. Do not ask for routine implementation approval.

## Product and constraints

Target Edvinci AI Hackathon 2026 PS-03: Indian college students reading public/fictional scholarship renewal policies and notices in English/Hindi. Preserve PDF/photo input with 2+ pages, bilingual summaries, amounts/dates/obligations/consequences, user-ticked checklist, source-quoted Q&A, risk warnings, professional-advice limits. Preserve simple view/read-aloud/calendar/comparison. Keep Cloudflare and Gemini on their existing free setup, browser PDF.js/Tesseract OCR, no paid fallback/subscription/database, no new account or credit card. Never expose the ignored local Gemini key. Do not submit until a fresh explicit user instruction.

Accuracy is a measured engineering aim, not a guarantee. A matching quotation is not proof of entailment, completeness, eligibility or institutional approval. Keep unsupported/conflicting facts unknown. Never manufacture user studies, Hindi review, accuracy percentages or pass results. Use public/fictional/nonpersonal input only; default in-memory storage, optional device-local save and complete app-data clear.

## Existing architecture

React/TypeScript/Vite frontend in src; shared Zod schemas/grounding in shared; Cloudflare Worker in worker/index.ts; Gemini structured JSON via native fetch; tests/unit and tests/e2e; evaluation evidence JSON. Read current files and installed package types first. Use small shared pure modules for reusable validation, scope, source review and OCR quality. Keep old authored fixtures and saved workspaces readable using optional/defaulted new fields. Retain explicit authored-example labels and actual live provenance.

## Stage 0: baseline and plan

Save this prompt before implementation. Inspect Git, schemas, API, OCR extraction, source review, persistence and current tests. Record baseline and staged progress in UPGRADE_PROGRESS.md. Do not rewrite the app or change stack. Reuse relevant Workers/React/cf skills. Commit reviewable checkpoints; never backdate history.

## Stage 1: numerical grounding in chat

Extend shared validation to chat answers, including bilingual direct answer, conditions and individual claims. Normalize ASCII/Devanagari digits and grouping separators carefully; compare complete tokens, not substring matches (80 is not 180). A claim's numbers must come from its own citations; comparisons/calculations not supported by explicit source must be withheld or clarified. Validate explicit dates and AND/OR wording conservatively. Do not check numbers in the user's question as though they were source claims. Unknown answers may have no citations but must not smuggle unsupported numeric claims. Preserve bounded repair, refusal and existing workspace.

Acceptance: reject invented threshold/amount/date despite an otherwise real quote; reject number present only on another page or another claim; accept genuine grouped amounts and source thresholds; handle Hindi digits; existing unit/browser tests remain valid.

## Stage 2: structured answers and bounded optional verification

Add backward-compatible structured fields to answers: direct answer remains text; optional conditions and unknowns; cited atomic claims. Show these fields clearly without duplicate long explanations. Update model prompts so supported claims quote their evidence, missing information remains unknown and exceptions/uncertainty are explicit.

Add a user-controlled extra source-check option for complex questions. It uses the same free model, at most one additional bounded verification call after a validated answer, never recursive agents or an unbounded retry loop. The verifier checks each claim and both languages against supplied source, not outside knowledge. Validate its verdict/schema/citations. An unsupported, uncertain, malformed or unavailable verification result must not display an unverified confident answer: return a clear needs-review response with source access. Label it model-reviewed, never guaranteed correct. Budget total time/output, do not log documents, expose no key, preserve quota-failure behavior. Default this option off and explain the extra free-quota usage. Make provenance clear.

Acceptance: deterministic provider-boundary tests for supported, unsupported, uncertain, malformed and quota/timeout paths; actual opt-in live verification smoke when free quota permits. No fabricated citations or fake success labels.

## Stage 3: explicit logical conditions

Add optional structured logic groups to requirements: all/AND, any/OR and conditional exception, with bilingual items and source citations. Preserve thresholds, interval bounds, negations, document alternatives and nonautomatic approval. Validate all numeric claims and source references; flag unsupported operator assertions rather than correcting them by guessing. Render the same shared condition component in requirement cards, checklist/simple view and print output. Do not build an eligibility score/calculator or auto-mark tasks complete.

Acceptance fixtures: grade AND attendance; enrolment letter OR bonafide certificate; medical certificate AND written approval; 70 inclusive to 75 exclusive; no automatic approval; optional report not mandatory; English/Hindi preserve the same logic. Legacy sample without new fields must still work.

## Stage 4: source review classifications

Replace the uncited-only ledger with all substantive source passages and clear classifications: action extracted, warning extracted, background information or needs review. Derive initial linkage from exact source references and do not claim semantic completeness. A summary/fact quote alone cannot certify an actionable passage complete. Include manual reader classifications, distinguish them from automated suggestions and retain them while switching tabs. Reset when source text/documents change; never silently reuse labels across revisions. Offer original-page access and a needs-review filter. No confidence percentage or fully-understood badge.

Acceptance: cited action/warning classification, uncited obligation flagged, cited background distinguished, manual review survives navigation, source edit invalidates prior decisions, source viewer accessible, no false claim of completeness.

## Stage 5: scope and OCR safeguards

Show a document scope card: detected scholarship name, academic year/cycle, issue date, document role, and exact supporting source where detected. Unknown fields stay unknown. Use conservative heading/year/date extraction, normalize identity formatting, and avoid treating publication year as academic cycle. Before merging documents, block known different scholarship/year combinations and expose uncertain scope for explicit review. Comparison may compare different sets but must mark different/uncertain applicability rather than suggest a replacement. Preserve explicit same-scope replacement workflow and never silently pick the newest date. Do not store student identity or award-recipient data.

For OCR retain page confidence and bounded low-confidence word/numeric tokens from Tesseract's actual output. Highlight suspect values next to editable text and original-page access; distinguish OCR confidence from AI correctness. Require an explicit page review for suspicious OCR before AI analysis. Edited text remains a user transcription, not automatically certified correct. Do not silently autocorrect 7.5 to 75 or invent dates. Preserve existing input/page/OCR limits and release workers/blob URLs. Older OCR fixtures without metadata must remain readable but require normal text consent.

Acceptance: mismatched cycles and scholarship names, unknown scope, issue year vs academic year, same-scope revision; OCR confidence chips, suspect digits, corrected text/review gate, unreadable-image rejection, real image->OCR->AI test. Verify installed Tesseract output options/types and document thresholds as review heuristics, not calibrated error probabilities.

## Stage 6: evaluation and delivery

Create 10-15 authored unfamiliar fictional policy cases with expected outcomes written independently of model responses: AND/OR, exception boundaries, optional evidence, absent payment, wrong-scope notices, conflicting dates, explicit supersession, ambiguous dates, excluded costs, source injection, Hindi digits and OCR mistakes. Run deterministic checks plus a small paced live-model subset using existing free quota; preserve failures and do not rerun selectively to claim perfect accuracy. Report fixture-specific results, not general accuracy. Prepare an anonymous 3-5-student usability checklist and Hindi review checklist; do not contact people or invent completion. These human checks remain honestly pending.

Run production build, meaningful unit tests, local browser suite, opt-in production PDF+3-question/photo flows and new verification/scope/review regressions. Inspect mobile layout and new controls visually. Check secret exclusion and public app/repo/samples/demo links signed out. Update README, EVALUATION, STATUS, HACKATHON_REVIEW and prepared submission text. Update demo only after verified flows, keep it under three minutes and public, preserve synthetic narration disclosure. Commit/push clean changes; deploy through existing cf config. Record version and actual checks. Leave entry unsubmitted.

## Definition of done

Each stage has actual implemented behavior, relevant passing checks and recorded limitations. All legacy core features work. New source and scope warnings are visible and cannot approve eligibility. Every additional provider call is bounded and free-tier only. Public deliverables match the final build. Distinguish completed automated work from pending independent human validation. Provide concise final links, test results, remaining limits and explicit unsubmitted status.
