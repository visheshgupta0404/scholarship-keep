import { PDFDocument, StandardFonts } from "pdf-lib";
import { readFile, writeFile } from "node:fs/promises";
const doc = await PDFDocument.create();
const font = await doc.embedFont(StandardFonts.Helvetica);
const image = await doc.embedPng(
  await readFile("public/samples/printed-notice.png"),
);
const page = doc.addPage([595, 842]);
page.drawText(
  "Fictional printed notice with a searchable header and image-only policy body.",
  { x: 35, y: 805, size: 10, font },
);
page.drawImage(image, {
  x: 35,
  y: 400,
  width: 525,
  height: (525 * image.height) / image.width,
});
const second = doc.addPage([595, 842]);
second.drawText(
  "Fictional second page. No additional requirements are stated here.",
  { x: 35, y: 780, size: 11, font },
);
await writeFile("public/samples/mixed-notice.pdf", await doc.save());
console.log("Created fictional mixed text/image PDF.");
