# Final demonstration — 13 December 2026

Final duration: **2:46.97** (166.967 seconds), below the three-minute limit.

Public video: https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view

Local export: `Scholarship-Keep-Demo.mp4`. Accessible sidecar transcript/captions: [Scholarship-Keep-Demo.srt](Scholarship-Keep-Demo.srt). Captions are also burned into the video, so they remain visible in any player.

## What the judge sees

| Time | Demonstrated behavior |
|---|---|
| 0:00–0:18 | Student problem, intended audience and clause-to-action approach; public app upload |
| 0:18–0:39 | Two-page PDF review, browser OCR of a synthetic printed-page image, document scope and consent |
| 0:39–1:02 | Genuine Gemini plan, AND conditions, bounded medical exception, actions, proof and consequences |
| 1:02–1:21 | Quotation and original PDF, personal checklist, evidence and calendar exports |
| 1:21–1:40 | Hindi, Simple view, browser-voice option and optional device saving |
| 1:40–1:57 | Source-based questions, document instructions and honest unknown payment date |
| 1:57–2:24 | Revised 22 January deadline, before/after evidence, impact review, explicit rebuild and revised calendar |
| 2:24–2:47 | Architecture, public code/app and bounded verification evidence |

## Production and verification

The recording uses the deployed app and genuine API responses. Five operations were recorded: analysis, document question, payment-date question, comparison and reviewed rebuild. No API mocking or prewritten example substitution was used. The question document list was withheld when verification failed; original source instructions remained available. The narration describes that source-review behavior without claiming the withheld list was verified.

All documents are fictional. The photo example is a generated printed-page image, explicitly labelled; it does not establish physical-camera performance. AI/OCR waiting time is removed and labelled in the edit. The revised plan and downloaded `.ics` were checked to contain 22 January 2027 and no old 15 January event.

The light 1080p/30 fps edit uses 0.4-second dissolves, a dedicated caption area and 38 synchronized caption cues derived from speech word boundaries. Narration is the generic synthetic Microsoft en-IN-PrabhatNeural voice, not an impersonation. Audio uses AAC stereo at 48 kHz, normalized near -16 LUFS without clipping. No music or paid service was used. Full technical decode and representative visual checks are recorded in `evaluation/final-demo-validation.json`. Perceptual listening by a human remains a useful final review; the automated environment could verify audio technically but could not hear its audio tool output.

Original captures, API results, word-boundary data and edit metadata remain in ignored `demo-assets/final/`; original binary footage and Microsoft font files are excluded from Git. The MP4 is distributed through the public Drive link. Earlier recordings are superseded. Drive metadata confirms anyone-with-link Reader access, file size and MD5 matching the local export. An anonymous browser opened the final viewer and observed active playback beyond five seconds with no player error after processing completed.

## Reproduce the edit

Requires project `npm ci`, Playwright Chromium, Python and installed Segoe UI on Windows. Free neural narration uses edge-tts 7.4.2, installed outside runtime dependencies:

```powershell
New-Item -ItemType Directory -Force demo-assets/final, work/video-tools
python -m pip install --target work/video-tools edge-tts==7.4.2
python scripts/make-final-narration.py
node scripts/capture-final-demo.mjs
node scripts/make-demo-cards.mjs
node scripts/render-final-demo.mjs
node scripts/validate-final-demo.mjs
```

Capture makes real, bounded Gemini requests against the public app and consumes shared free quota. Use fictional inputs only. `--master-only` reuses encoded scene files when correcting captions/final composition. Reproduction is an authoring workflow, not needed to run the app. Network/provider availability can change.

The user authorized this final demo. The hackathon form has not been submitted. Independent student feedback, fluent Hindi review, physical-camera and full screen-reader checks remain pending; no such results are claimed.
