# Unfamiliar-document live judge audit — 13 December 2026 IST

Verdict: **not ready to call submission-ready**. Existing demo workflows pass, but newly authored unfamiliar documents expose completion limitations. No demo was made and no entry submitted.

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
