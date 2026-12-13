# Final demonstration — 13 December 2026

Final duration: **2:55.40** (175.4 seconds), below the three-minute limit.

Public video: https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view

Local export: `Scholarship-Keep-Demo.mp4`. Accessible sidecar transcript/captions: [Scholarship-Keep-Demo.srt](Scholarship-Keep-Demo.srt). Captions are also burned into the video, so they remain visible in any player.

## Storyline revision

The opening states the problem through Asha, an explicitly fictional student: seeing a deadline is not enough if signed proof and attendance conditions are missed. The narration follows her from document review through a plan, original evidence, Hindi/Simple reading, source-based questions and a revised notice. Guided instructions invite the viewer to click Source and compare evidence. The ending returns to her clearer next step and thanks the viewer politely, inviting them to try the public sample. No real student outcome, financial-loss statistic or renewal guarantee is invented.

At the user's request, zoom-in/out effects were removed. App footage uses a fixed frame, with the same story, narration, captions, dissolves and timing. Existing verified recordings are reused; no new provider requests or app changes were needed.

## What the judge sees

| Time | Demonstrated behavior |
|---|---|
| 0:00–0:22 | Student problem: one missed rule, fictional Asha and where to begin |
| 0:21–0:42 | Guided PDF/photo upload, local extraction, scope review and consent |
| 0:42–1:05 | Genuine Gemini plan, AND conditions, medical exception and practical actions |
| 1:05–1:24 | Click Source, inspect original evidence, checklist and exports |
| 1:24–1:45 | Hindi, Simple view, browser voice and optional device saving |
| 1:45–2:05 | Prepare documents, check original instructions and unknown payment date |
| 2:05–2:32 | Compare revised notice, inspect impact, explicit rebuild and updated calendar |
| 2:32–2:55 | Return to Asha's next steps, bounded AI explanation, polite thank-you and invitation |

## Production and verification

The recording uses the deployed app and genuine API responses. Five operations were recorded: analysis, document question, payment-date question, comparison and reviewed rebuild. No API mocking or prewritten example substitution was used. The question document list was withheld when verification failed; original source instructions remained available. The narration describes that source-review behavior without claiming the withheld list was verified.

All documents are fictional. The photo example is a generated printed-page image, explicitly labelled; it does not establish physical-camera performance. AI/OCR waiting time is removed and labelled in the edit. The revised plan and downloaded `.ics` were checked to contain 22 January 2027 and no old 15 January event.

The light 1080p/30 fps edit uses 0.4-second dissolves, a dedicated caption area and synchronized caption cues derived from speech word boundaries. Narration is the generic synthetic Microsoft en-IN-PrabhatNeural voice, not an impersonation. Audio uses AAC stereo at 48 kHz, normalized near -16 LUFS without clipping. No music or paid service was used. Full technical decode and representative visual checks are recorded in `evaluation/final-demo-validation.json`. Perceptual listening by a human remains a useful final review; the automated environment could verify audio technically but could not hear its audio tool output.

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

The user authorized this final demo. The hackathon form was successfully submitted on 13 December 2026 at 7:46 PM IST; see SUBMISSION.md. Independent student feedback, fluent Hindi review, physical-camera and full screen-reader checks remain pending; no such results are claimed.
