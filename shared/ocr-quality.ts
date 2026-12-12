import type { SourceDocument } from "./schema";
type Page = SourceDocument["pages"][number];
export function needsOCRReview(page: Page) {
  return (
    page.method === "ocr" &&
    !!page.ocrQuality &&
    !page.ocrQuality.reviewed &&
    (page.ocrQuality.confidence < 75 ||
      page.ocrQuality.suspectTokens.length > 0)
  );
}
export function checkOCRReviewed(documents: SourceDocument[]) {
  if (documents.some((d) => d.pages.some(needsOCRReview)))
    throw new Error(
      "Review the flagged OCR pages against the originals and confirm each page before AI processing.",
    );
}
export function ocrQuality(
  confidence: number,
  words: { text: string; confidence: number }[],
) {
  const clamp = (n: number) =>
    Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : 0;
  return {
    confidence: clamp(confidence),
    reviewed: false,
    suspectTokens: words
      .filter(
        (w) =>
          w.text.trim() &&
          (clamp(w.confidence) < 60 ||
            (/[0-9०-९]/.test(w.text) && clamp(w.confidence) < 85)),
      )
      .slice(0, 100)
      .map((w) => ({
        text: w.text.slice(0, 150),
        confidence: clamp(w.confidence),
      })),
  };
}
