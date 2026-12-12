import { it, expect } from "vitest";
import { sampleDocuments, updateDocument } from "../../shared/sample";
import {
  detectScope,
  inspectScopes,
  checkScopeForAnalysis,
} from "../../shared/scope";
import {
  ocrQuality,
  needsOCRReview,
  checkOCRReviewed,
} from "../../shared/ocr-quality";
it("detects same scholarship/cycle despite different issue dates and blocks wrong cycles", () => {
  expect(inspectScopes([...sampleDocuments, updateDocument]).status).toBe(
    "same",
  );
  const wrong = structuredClone(updateDocument);
  wrong.pages[0].text = wrong.pages[0].text.replaceAll("2026–27", "2027–28");
  expect(() =>
    checkScopeForAnalysis([...sampleDocuments, wrong], true),
  ).toThrow("different");
});
it("does not infer the academic cycle from the issue date", () => {
  const d = structuredClone(updateDocument);
  d.pages[0].text =
    "UDAYA STUDENT SCHOLARSHIP\nIssued 8 January 2027. This document has no labelled academic cycle.";
  expect(detectScope(d).cycle).toBeNull();
  expect(detectScope(d).issueDate).toBe("8 January 2027");
  expect(() => checkScopeForAnalysis([...sampleDocuments, d])).toThrow(
    "uncertain",
  );
  expect(() =>
    checkScopeForAnalysis([...sampleDocuments, d], true),
  ).not.toThrow();
});
it("flags uncertain OCR numerals without silently editing them and requires review", () => {
  const quality = ocrQuality(90, [
    { text: "7.5", confidence: 70 },
    { text: "certificate", confidence: 98 },
  ]);
  const d = structuredClone(sampleDocuments[0]);
  d.pages[0].method = "ocr";
  d.pages[0].ocrQuality = quality;
  expect(quality.suspectTokens.map((w) => w.text)).toEqual(["7.5"]);
  expect(needsOCRReview(d.pages[0])).toBe(true);
  expect(() => checkOCRReviewed([d])).toThrow("flagged");
  quality.reviewed = true;
  expect(() => checkOCRReviewed([d])).not.toThrow();
});
