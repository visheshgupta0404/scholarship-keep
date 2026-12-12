# Worker profiling and reviewer preparation — 12 December 2026

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

## Result

A real analysis workload was exercised and a CPU profile was decoded. Profiling is **inconclusive for application hotspots**, not a successful per-request CPU benchmark. No speculative Worker optimization was made. One real error-response issue was fixed and deployed as version `24576bff-630b-4fea-bc84-65d7ca33b8bf`.

## Capture evidence

The first two captures returned Cloudflare error 10393, no recent executions, even though the paired real fictional analyses returned HTTP 200 (5,598 ms and 12,559 ms). Starting analysis before capture allowed the third attempt to obtain a 30-second profile. That analysis was rejected after the bounded model-repair path with HTTP 400 and the internal message `AND conditions need explicit evidence and both items.`

Decoded third capture: 8 sample records, CPU values in nanoseconds, 1 ms sample period; 8 ms total sampled values, comprising 7 ms garbage-collector samples and 1 ms idle. It has no application-function frames. This is sampled isolate activity during capture, **not a measurement of total CPU for that request**. It cannot identify an application hotspot or prove that garbage collection is a bottleneck. Capture began after request initiation, so initial parsing/validation may be missed. The profiler can also select another recently active isolate.

Evidence:

- `evaluation/worker-analysis-attempt1.json`
- `evaluation/worker-analysis-attempt2.json`
- `evaluation/worker-analysis-rejected-capture.json`
- `evaluation/worker-analysis-rejected.cpu.pprof`
- `evaluation/worker-analysis-rejected-profile.json`

After deploying the response fix, the fourth analysis returned HTTP 200 (15,697 ms). The fifth returned the corrected safe HTTP 422 response (12,955 ms). Both new captures returned Cloudflare no-recent-execution errors. These failures are retained as `evaluation/worker-analysis-attempt4.json` and `evaluation/worker-analysis-capture.json`. No old binary profile is associated with a failed new capture.

These five requests are a diagnostic exercise, not a model-accuracy dataset. Two rejected generations demonstrate that live output still varies and strict evidence checks sometimes prevent a result. The checks were preserved; no sample was substituted, retry count increased or provider switched. Remote request wall time includes model/network waiting and is not Worker CPU time.

## Fix and tests

Previously, a generic semantic validation error on the second model attempt was thrown into the input-error handler, returning HTTP 400 and a technical validation message. Now all rejected model results after the existing two attempts return HTTP 422 with a clear retry/office message and a statement that the workspace is preserved. Unsupported output remains rejected.

A regression test reproduced HTTP 400 before the fix and passes afterward. All 60 unit checks pass. Five targeted browser tests pass against the deployed public app, including the new simulated HTTP 422 path: document text and the previous plan remain available, the retry button is enabled, and a rejected result is never labeled live AI analysis. The new failure-path browser test deliberately mocks the response; the fifth profiling request separately observed the actual deployed HTTP 422 response.

One pre-existing browser test raced the newly asynchronous example loading on the public network. Its precondition now waits for the example to appear before testing invalid-file replacement. The initial failure is not hidden; the corrected five-test public suite passed.

## Reproduction and interpretation

Use `scripts/profile-analysis.mjs` only for an intentional diagnostic run: set `PROFILE_VERSION` to the expected current deployed UUID. It makes one real free-quota analysis call and attempts a 30-second CPU capture. It removes stale current-profile artifacts first. It records capture errors rather than claiming success. The CLI targets latest-deployed; the recorded UUID is the operator-supplied expected version, not a version decoded from the binary. Do not run it repeatedly to chase a favorable result.

Decode a successful capture with:

`python scripts/decode-pprof.py <input.cpu.pprof> <output.json>`

The decoder uses the existing Python protobuf installation and declarations of the relevant fields from [Google's pprof schema](https://github.com/google/pprof/blob/main/proto/profile.proto). It accepts raw/gzipped protobuf and includes a small constructed idle/active sanity check. Unknown fields are skipped by protobuf. Application source mappings cannot help when the capture contains no application frames.

[Cloudflare profiling documentation](https://developers.cloudflare.com/workers/observability/profiling-in-production/) explains that capture needs traffic before and during collection and targets a recently loaded isolate. No account/plan changes or paid tooling were enabled.

## Human validation

The user chose to arrange reviewers later. Ready-to-share student tasks are in `REVIEWER_CHECKLIST.md`; meaning-specific language checks are in `HINDI_REVIEW_CHECKLIST.md`. `USER_VALIDATION_TASK_PACK.md` contains the facilitator answer key and decision criteria. Empty CSV templates are in `validation/`.

No volunteers were contacted, no independent Hindi review occurred, and no results were invented. Demo production and hackathon submission remain on hold.
