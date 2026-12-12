import { PDFDocument, StandardFonts } from "pdf-lib";
import fs from "node:fs/promises";
import { chromium } from "@playwright/test";
import crypto from "node:crypto";
const root = "work/judge-unfamiliar";
const cases = {
  policy: [
    `KESAR ACCESS SCHOLARSHIP - FICTIONAL JUDGE TEST
Academic year 2026-27 | Issued 2 December 2026
1. Award
Annual assistance is INR 36,500 for tuition only. Hostel and transport costs are not covered.
2. Renewal conditions
Renewal requires CGPA at least 7.2 AND attendance at least 81 percent. Both conditions are required.
Students with attendance from 78 percent to below 81 percent may request an exception with a medical certificate AND written approval from the scholarship office. Approval is not automatic. No academic exception is stated.
3. Documents
Submit an enrolment letter OR a bonafide certificate. Either one is enough. A progress report is recommended but is not mandatory.`,
    `KESAR ACCESS SCHOLARSHIP - FICTIONAL JUDGE TEST
Academic year 2026-27
4. Deadline
Submit the renewal form by 18 February 2027. Late applications require a written extension; there is no automatic grace period.
5. Withdrawal and other awards
If a student withdraws before 30 June 2027, the student must repay INR 12,000 within 21 days of written notice. This relative repayment period has no fixed calendar date in this policy.
Declare any overlapping tuition scholarship for the same academic year.
6. Decision
A complete submission does not guarantee renewal. The policy does not specify the payment date or appeal deadline.
All text is fictional and nonpersonal. Contact the scholarship office for clarification.`,
  ],
  revision: [
    `KESAR ACCESS SCHOLARSHIP - FICTIONAL REVISED NOTICE
Academic year 2026-27 | Issued 10 December 2026
This notice explicitly replaces only section 4 of the Kesar Access Scholarship policy issued 2 December 2026. The renewal submission deadline is now 25 February 2027. All other conditions, required documents and withdrawal obligations remain unchanged.
This is fictional nonpersonal test data.`,
  ],
  information: [
    `DEVIKA INFORMATION SCHOLARSHIP - FICTIONAL INFORMATION ONLY
Academic year 2026-27
The scholarship office has already received all renewal records. No application is required. No documents are required. No fee is payable. This notice asks the reader to do nothing.`,
    `DEVIKA INFORMATION SCHOLARSHIP - FICTIONAL INFORMATION ONLY
Academic year 2026-27
This letter provides background information only. It announces that the review is ongoing and gives no decision or payment date. There are no action deadlines in this letter.
Fictional nonpersonal testing material.`,
  ],
};
for (const [name, pages] of Object.entries(cases)) {
  const doc = await PDFDocument.create(),
    font = await doc.embedFont(StandardFonts.Helvetica);
  for (const text of pages) {
    const p = doc.addPage([595, 842]);
    let y = 795;
    for (const para of text.split("\n")) {
      let line = "";
      for (const word of para.split(/\s+/)) {
        const next = line ? line + " " + word : word;
        if (font.widthOfTextAtSize(next, 11) > 505) {
          p.drawText(line, { x: 40, y, size: 11, font });
          y -= 16;
          line = word;
        } else line = next;
      }
      p.drawText(line, { x: 40, y, size: 11, font });
      y -= 22;
    }
  }
  await fs.writeFile(`${root}/${name}.pdf`, await doc.save());
}
const b = await chromium.launch();
const page = await b.newPage({
  viewport: { width: 1200, height: 680 },
  deviceScaleFactor: 1,
});
await page.setContent(
  `<html><body style="font:26px Arial;padding:35px;background:white;color:black"><h2>ASTER COMPLETION SCHOLARSHIP</h2><p>Academic year 2026-27. Fictional nonpersonal test.</p><p>The tuition award is INR 18,000. Hostel costs are not covered.</p><p>Submit a signed renewal form AND an attendance letter by 9 March 2027.</p><p>Late applications are rejected. Renewal is not automatic.</p><p>The payment date is not stated. Ask the scholarship office.</p></body></html>`,
);
await page.screenshot({ path: `${root}/photo.png` });
await b.close();
const expected = {
  policy: {
    amount: "36,500",
    deadline: "18 February 2027",
    exception:
      "78 inclusive to 81 exclusive; medical certificate AND written approval; not automatic",
    alternatives: "enrolment letter OR bonafide certificate",
    optional: "progress report is not mandatory",
    withdrawal:
      "INR 12,000 within 21 days of written notice; no fixed repayment calendar date",
  },
  revision: { deadline: "25 February 2027", scope: "only section 4 replaced" },
  information: { actions: 0, payment: "not stated" },
  photo: {
    amount: "18,000",
    deadline: "9 March 2027",
    proof: "signed renewal form AND attendance letter",
  },
};
const hashes = {};
for (const file of [
  "policy.pdf",
  "revision.pdf",
  "information.pdf",
  "photo.png",
])
  hashes[file] = crypto
    .createHash("sha256")
    .update(await fs.readFile(`${root}/${file}`))
    .digest("hex");
await fs.writeFile(
  "evaluation/unfamiliar-judge-expectations.json",
  JSON.stringify(
    {
      authoredBeforeInference: true,
      note: "New fictional documents distinct from earlier Udaya and frozen corpus cases. Synthetic printed image, not a real camera photo.",
      cases,
      expected,
      hashes,
    },
    null,
    2,
  ),
);
console.log("Created and froze unfamiliar fictional judge documents.");
