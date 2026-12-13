# Pre-demo handoff — 13 December 2026 IST

**Historical checkpoint:** Final demo work was subsequently authorized on 13 December. See DEMO.md for the current captioned video. The human-review deferrals below still apply.

Scope: finish automated pre-demo checks only. The user explicitly chose to arrange actual student feedback, independent Hindi review and physical-camera testing later. Those checks are not claimed complete. No participant was contacted and no results were invented.

## Completed automated work

- Known unfamiliar Kesar/Aster failures resolved and retained in the audit history. All seven real public operations and eleven fixture-specific result assertions passed in the preceding release check.
- Existing validation evidence: 90 unit checks and 23 non-live browser checks. These are bounded software/fixture checks, not universal model accuracy.
- Anonymous checks: app, health, repo and original/revised/mixed PDF links return 200. Health reports configuration, not guaranteed provider quota. Local secret files are untracked and the actual local key is absent from built client assets.
- Keyboard Enter opens original source and Escape closes it. Prior browser tests also verify focus returns.
- English/Hindi at simulated 200% CSS zoom and 390 px comparison checked. Visual inspection caught internal card clipping despite no page-level overflow. Content-width container queries now reflow fact cards and workspace columns; the internal-clipping check passes. This is a CSS zoom laboratory check, not a screen-reader or physical-device certification.
- No new runtime dependency, service, subscription or paid plan introduced. No video/audio generation or submission performed.

## Demo handoff assets

- Public app: https://scholarship-keep.visheshg990.workers.dev/
- Repository: https://github.com/visheshgupta0404/scholarship-keep
- Two-page sample: public/samples/udaya-renewal-policy.pdf
- Revised notice: public/samples/udaya-revised-notice.pdf
- Mixed PDF: public/samples/mixed-notice.pdf
- Unfamiliar audit evidence: evaluation/unfamiliar-judge-resolved.json and evaluation/failure-resolution-checks.json
- Current source-review behavior and limitations: UNFAMILIAR_JUDGE_AUDIT.md
- Frozen unfamiliar fixtures can be regenerated with scripts/unfamiliar-judge-fixtures.mjs; no need to regenerate them merely for recording.

Existing Drive recording is a draft of an earlier build. When demo work is explicitly resumed, show the current app with genuine model output, distinguish prewritten examples, use fictional material, keep the video within three minutes and include synchronized narration and captions. Do not claim student validation, independent Hindi approval, real-camera accuracy or guaranteed renewal.

## Deferred by user choice

Student sessions: REVIEWER_CHECKLIST.md and validation/student-results.csv.
Independent fluent Hindi review: HINDI_REVIEW_CHECKLIST.md and validation/hindi-results.csv.
Physical camera: photograph only a fictional sample, inspect extracted numbers and dates against the original, record actual device/outcome when performed. Clear the workspace afterward. Synthetic image tests are already labeled as synthetic.

## Completion notification

Automated pre-demo work is complete. The final public rerun passed all five keyboard/layout/runtime checks, with no internal card clipping. Eight affected browser regressions, production build and formatting passed. Deployed version: 13476689-6d31-400a-8a61-64f66ce24b6d. The project can move to the demo stage. This does not certify general accuracy or silently authorize demo production/submission. Manual checks remain deferred as above. Provider free quota can change; check availability when recording.
