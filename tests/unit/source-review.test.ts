import { it, expect } from "vitest";
import { reviewPassages } from "../../shared/source-review";
import { sampleAnalysis, sampleDocuments } from "../../shared/sample";
it("distinguishes cited actions and warnings from uncited actionable text", () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text +=
    "\n\nYou must provide a fictional extra form before renewal can proceed.";
  const rows = reviewPassages(sampleAnalysis, docs);
  expect(rows.some((r) => r.category === "action")).toBe(true);
  expect(rows.some((r) => r.category === "warning")).toBe(true);
  expect(
    rows.find((r) => r.text.includes("fictional extra form"))?.category,
  ).toBe("review");
});
