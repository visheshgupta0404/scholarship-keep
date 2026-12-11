# Evaluation evidence

## Observed on 12 December 2026 (Asia/Kolkata)

- `npm run build`: passed TypeScript checking and production bundling.
- `npm test`: 14 checks passed across grounding/date/calendar suites.
- `npm run test:e2e`: 7 Playwright tests passed in 24.4 seconds on localhost.
- Chrome start/workspace layout inspected through the computer-use browser.
- `npm install` audit: zero reported vulnerabilities at installation.

## Browser coverage

1. Author-written sample labelled correctly; no AI call for loading sample; citations modal; English/Hindi switching; checklist updates.
2. Two-page PDF upload and extracted text; consent gating; missing-key error retains document review.
3. Explicit IndexedDB save, refresh/restore and clearing.
4. 390px mobile page has no horizontal overflow and provides clearing.
5. Prewritten update comparison displays both sources and preserves original deadline.
6. Calendar file contents, print output and editable clarification draft.
7. Printed-page photograph OCR reads the deadline; blank image is rejected rather than interpreted.

## What this does NOT establish

The author-written sample and comparison are not model predictions. Unit checks validate rejection and export logic, not general extraction accuracy. The synthetic photograph is not a real user's camera capture. No real-user time saving, institutional decision or live-model accuracy is claimed. Public deployment and real provider calls must be recorded below after they actually succeed.

## Pending

- Real free-tier Gemini analysis, unsupported question and update comparison.
- Evaluation on unseen nonpersonal documents, including exceptions and contradictory instructions.
- Public deployment and production runtime CPU/response checks.
- Actual real-user usability review.
- Final round of checks after any subsequent code changes.
