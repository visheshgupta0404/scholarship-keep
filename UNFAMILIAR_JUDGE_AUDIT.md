# Unfamiliar-document live judge audit — 13 December 2026 IST

> Latest: the known Kesar/Aster blockers are resolved; see Failure resolution below. Earlier failures are preserved as history.

Historical verdict before the fixes below: **not ready to call submission-ready**. Existing demo workflows pass, but newly authored unfamiliar documents expose completion limitations. No demo was made and no entry submitted.

New frozen fixtures: Kesar two-page renewal policy and revised notice; Devika information-only letter; Aster synthetic printed PNG. Expectations and hashes were written before inference in evaluation/unfamiliar-judge-expectations.json. These are fictional, nonpersonal documents; the image is not a real camera capture.

Initial public browser run: Kesar analysis returned 200 with correct INR 36,500, 18 February deadline, AND/OR conditions and exception. Hindi view and original page were opened. All three follow-up questions returned 200, including an unstated payment date. Revision correctly changed the deadline to 25 February. However, optional progress-report and conditional repayment actions were omitted; repayment appeared only as a warning. Information-only letter returned 422 incorrectly. Aster photo returned 200 with correct INR 18,000 and 9 March deadline. Raw evidence remains in unfamiliar-judge-initial.json.

Implemented fixes: reconstruct physically wrapped PDF sentences before clause classification; recognise explicit absence of obligations; use the existing single repair attempt to request uncovered actions, including optional and conditional ones; keep repair source quotes in untrusted data; block a withdrawal cutoff from becoming a relative repayment calendar date. Header labels do not become missing obligations. Coverage enforcement is deliberately bypassed for update document sets to avoid reviving superseded instructions; review remains necessary there.

87 unit checks pass; 22 non-live browser checks passed. Production build and formatting pass. Deployed version 1599b219-a535-460e-88d5-d70d1e49d0ad.

Final public retest (unfamiliar-judge-verified.json): Devika now returns HTTP 200 with zero fabricated actions. Kesar and Aster both returned HTTP 422 after bounded repair. Earlier failures are retained separately. The app preserves the workspace and does not substitute a sample, but the unfamiliar-policy/photo completion rate is not acceptable for an unqualified readiness claim. These results are not an accuracy percentage. No further blind reruns were used to manufacture a pass.

Before submission:

1. Resolve the unfamiliar Kesar/Aster completion blocker: diagnose rejected generated output against the actual extracted source; distinguish genuine unsupported claims from excessively strict coverage matching. Retest the unchanged fixtures and retain every attempt. Do not weaken exact evidence checks or add unbounded model calls.
2. When the user resumes demo work, produce a current video of up to three minutes with synchronized narration and captions; existing video is a draft of an earlier build.
3. Recheck public repo/app/video/sample links, README setup/AI disclosure, prepared description and free quota availability before submission. Submit only after explicit authorization, using the registered account and PS-03 track.
4. Strongly recommended: actual student sessions, fluent independent Hindi review and real phone-camera photo testing. These are quality checks, not additional mandatory event deliverables; none is claimed complete.

Official deadline: 13 December 2026, 21:00 IST. Keep repository and links public through results on 20 December. Sources: https://www.edvinci.com/hackathons/edvinci-ai-hackathon-2026/rules and /problems/3.

## Failure resolution — 13 December 2026 IST

Known Kesar/Aster blockers are resolved on the unchanged fixtures. Latest public run: evaluation/unfamiliar-judge-resolved.json. All seven real operations returned 200, with no page errors. Eleven result checks in evaluation/failure-resolution-checks.json pass: amount/date, optional progress report, conditional repayment with no invented calendar date, OR evidence, nonautomatic exception, unknown payment date, revised deadline, zero fabricated information-letter tasks and Aster image facts/date. Kesar contains seven interpreted actions; none of the three analyses needed fallback review tasks in this run.

Root cause and fix: the model sometimes concatenated noncontiguous real source sentences into one citation. The resolver splits these only if every sentence independently matches the same identified source page exactly. Invented wording, wrong pages and unsupported numerical/meaning claims remain rejected. The validation suite covers these distinctions. Single-sentence misquotes are not fuzzily repaired.

Coverage repair remains bounded to two model attempts. If a grounded result still has unmapped source clauses, code adds explicitly labeled source-review tasks preserving original quotations, rather than inventing instructions or discarding all useful supported output. These tasks retain unresolved status in source coverage, receive no calendar date, and are not claims of interpreted compliance. Model-supplied origin labels are removed. Quotes are bounded to the existing size limit. The review-task display was also moved outside the optional condition wrapper so it is visible even without a condition field; an actual browser regression caught this issue.

Validation: 90 unit checks; 23 non-live browser checks; one additional targeted public display check; seven real public operations plus eleven stored-result assertions. Build and formatting pass. Final deployment 784cd286-5525-4b3a-8bbd-c8abdea86400. The seven-operation run exercised the same backend immediately before the final frontend-only review-label display fix; that final display passed the public targeted check. All prior failures are retained. These finite results do not prove general model accuracy or independent Hindi quality.

Remaining before submission: final current demo under three minutes with synchronized narration/captions (only when requested); final public-link/README/description/quota checks; explicit submission authorization. Actual student/Hindi review and real-camera testing remain recommended and pending. No paid services were enabled, no demo was generated and no project was submitted.
