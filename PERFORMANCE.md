# Performance pass — 12 December 2026

> Current work: see [WORK_LEDGER.md](WORK_LEDGER.md). Earlier counts, deployment IDs and completed milestones below are historical checkpoints. Human review, demo production and submission remain on hold.

Deployed version: `b04fb2bb-563f-46ed-8932-68c1697ab9ef`.
Public app: https://scholarship-keep.visheshg990.workers.dev/

## Changes

- Moved example data, API client and restoration schemas behind dynamic imports.
- Loaded the comparison component separately while preserving its mounted state across tab changes.
- Moved upload processing behind the upload action. Image-only OCR no longer imports PDF.js.
- Extracted shared limits into a dependency-free module so basic validation does not eagerly import Zod.
- Preserved cancellation/version checks across new asynchronous import boundaries.
- Replaced a test-only DOM `prepend` call with equivalent `insertBefore` to resolve the current DOM/Workers type overload conflict.
- No new service, runtime dependency, paid plan or API provider was introduced.

## Mobile loading

Three fresh Chromium contexts against the public app per version: 390×844 viewport, 150 ms network latency, 1.6 Mbps download, 0.75 Mbps upload and 4× CPU slowdown. Before and after used the same script. The final after series ran after other browser jobs finished. These are laboratory observations on this computer, not real-device or field percentiles; network/CDN and machine variability remain.

| Metric | Before | After |
|---|---:|---:|
| Main JS, uncompressed | 408.98 KB | 298.91 KB |
| Main JS, build gzip | 123.73 KB | 93.02 KB |
| Median initial JS encoded body bytes | 127,331 B | 95,809 B |
| Median observed LCP | 2,648 ms | 2,032 ms |
| LCP range | 2,632–2,832 ms | 1,992–2,196 ms |
| Median accumulated long-task duration | 382 ms | 236 ms |
| Observed CLS, every run | 0 | 0 |
| Horizontal page overflow | none | none |

Main JS is 26.9% smaller; median observed loading is 23.3% faster in this small sample. Long-task duration here is the sum of observed tasks over 50 ms, **not Lighthouse TBT**. The landing-only observer window is 2.5 seconds after navigation completes. LCP uses the last observed entry, not a full-session field collector.

The separate mobile interaction probe recorded Event Timing entries up to 176 ms under 4× CPU slowdown. Example readiness took 1,638 ms including automation, network imports and rendering. These limited scripted interactions do not establish field INP. Raw entries can share an interaction ID; they must not be summed as separate interactions.

Reference for interpretation: [Google Web Vitals](https://web.dev/articles/vitals) distinguishes lab checks from field data and recommends field evaluation at the 75th percentile. We have not claimed a field Core Web Vitals pass or a Lighthouse score.

Reproduce: `node scripts/performance.mjs evaluation/performance-new.json` and `node scripts/interaction-lab.mjs`.
Raw evidence: `evaluation/performance-before.json`, `evaluation/performance-after.json`, `evaluation/interaction-lab.json`.

## OCR memory

Two reads of the fictional printed notice, each followed by clear, without any AI request:

- Initial summed Chromium working set: 210.4 MiB.
- Peak cycles: 326.5 MiB and 322.9 MiB.
- After-clear working set: 270.7 MiB and 274.8 MiB.
- Main-page JS heap after clear/forced GC: 2.97 MiB and 3.08 MiB.
- PDF.js/worker requests during image-only processing: **zero**.

This confirms that the exercised path completes repeatedly and avoids the unnecessary PDF dependency. It does not prove absence of leaks or mobile-device safety. Browser caches and allocator retention mean working set does not return to the initial baseline. Summed process working sets may double-count shared memory; main-page JS heap excludes worker/WASM memory. Larger scans, six-page batches and real low-memory phones need separate testing. No arbitrary image downscaling was added because it could damage number/date recognition.

Reproduce on Windows: `node scripts/ocr-memory.mjs`. Evidence: `evaluation/ocr-memory.json`.

## Cloudflare CPU profiling

The existing account accepted `cf workers versions profile latest-deployed --worker scholarship-keep --profile-type cpu --duration-ms 1000` after a health request warmed the Worker. No plan or account setting changed. An initial attempt returned no recent executions. The captured binary profile is retained as `evaluation/worker-idle.cpu.pprof`; its capture contained only root/idle samples. It was taken before the optimized deployment and is **not a representative analysis CPU benchmark**. Deployment startup was 9 ms, which also is not per-request CPU time.

No claim is made that AI-request CPU or heap has been fully profiled. Inference wall-clock time includes remote network/model waiting and cannot be substituted for Worker CPU. A representative profile should be captured during an intentional analysis request and decoded with a pprof viewer before making further Worker optimizations.

## Validation and remaining work

- Production build and formatting pass.
- 59 unit checks pass.
- 15 non-live browser checks pass; the two quota-consuming tests are skipped in that suite.
- Both explicit public live tests pass: PDF/analysis/questions/comparison (26.2 s) and photo/OCR/review/analysis (7.1 s).
- Existing limits, evidence validation, consent and cancellation behavior remain covered.
- Real student usability and independent Hindi review remain pending in `USER_VALIDATION_TASK_PACK.md`.
- App state still lives in the central component; the comparison module now loads separately. A broad state/component rewrite is deferred because this pass found a concrete dependency-loading issue, and a larger rewrite has no measured performance benefit yet.
- Demo recording/narration/caption production remains deferred until the final stage. No hackathon submission was made.

## Follow-up profiling and reviewer preparation

See WORKER_PROFILE_REVIEW.md for the subsequent real-workload captures, Cloudflare capture failures and decoded evidence. The available active-window profile had only 7 ms of garbage-collector samples plus 1 ms idle; it did not expose an application hotspot or establish per-request CPU. The existing evidence checks rejected two of five diagnostic generations, so model output remains variable. A discovered model-rejection HTTP status/message issue was fixed and deployed as version 24576bff-630b-4fea-bc84-65d7ca33b8bf. All 60 unit checks and five targeted public browser checks pass. Student/Hindi review checklists and blank result sheets are ready; reviewers remain pending by user choice.
