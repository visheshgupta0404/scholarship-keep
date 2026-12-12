# Three-minute demo script

## Current direction

Demo production is deferred until the final stage, after product work is finished. Do not record, regenerate narration, encode or upload another demo now. Existing recordings are drafts. When the user resumes final demo work, include synchronized captions alongside the audio narration, check caption timing/readability and keep the final video within three minutes. The hackathon entry remains unsubmitted.


Target 2:50; show the working product, not only slides. Use only fictional sample documents.

- 0:00–0:20: “A scholarship renewal can require several independent conditions. A summary can hide the next action. Scholarship Keep connects each clause to a requirement, evidence, deadline and checklist.”
- 0:20–0:50: Upload the fictional two-page sample, review the extracted text and run **live analysis**. Do not substitute the author-written example without clearly stating it.
- 0:50–1:20: Show CGPA AND attendance and the limited medical exception. Open original evidence. Show that the transcript and attendance certificate are both required.
- 1:20–1:40: Switch Hindi; mark a checklist action complete. Explain that this is user progress, not institutional approval.
- 1:40–2:10: Upload revised notice; run **live comparison**. Show its explicit section replacement and original/new citations. Explain that the original plan is not silently changed.
- 2:10–2:30: Ask when payment arrives. Show the honest not-stated response, not an invented date.
- 2:30–2:45: Download calendar/print plan and prepare a clarification draft. Nothing is sent automatically.
- 2:45–2:55: State only the actual measured test results and known limitations.

Recorded locally: `Scholarship-Keep-Demo.mp4`, duration **2:30.45**, using the actual deployed app, real model calls and fictional documents. Narration uses the stock Microsoft David synthetic voice. The recording script is in `scripts/record-demo.mjs`; narration generation uses Windows System.Speech. Source narration text is provided in `scripts/demo-narration.json`. Refreshed after replacing the blank native PDF preview with PDF.js canvas rendering.

The video and raw assets are deliberately excluded from Git. The refreshed video includes simple reading and is published at https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view with anyone-with-link Viewer access. The full encoded video/audio decode successfully; representative source, reading and closing frames were inspected. The entry remains unsubmitted. See `demo-assets/recording.json` for capture details.

Reliability release: video refreshed to show scope metadata, explicit conditions and structured Q&A / extra-review option. Duration 2:30.45; full video/audio decode passes. Representative scope, original-source and answer frames inspected. Drive file updated in place; no hackathon form submitted.
