import type { Citation, SourceDocument, Language } from "../../shared/schema";
import { needsOCRReview } from "../../shared/ocr-quality";
export function OCRReview({
  page,
  lang = "en",
  onReview,
  onSource,
}: {
  lang?: Language;
  page: SourceDocument["pages"][number];
  onReview: (value: boolean) => void;
  onSource: (c: Citation) => void;
}) {
  if (page.method !== "ocr" || !page.ocrQuality) return null;
  const quality = page.ocrQuality;
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  return (
    <aside className="ocr-review">
      <strong>
        {t("OCR engine score:", "OCR इंजन अंक:")} {Math.round(quality.confidence)}{" "}
        / 100
      </strong>
      <p className="small muted">
        {t(
          "This is a text-recognition review signal, not AI accuracy or a probability the page is correct. Check numbers, decimal points and dates against the image. Editing text does not certify it.",
          "यह पाठ पहचान की समीक्षा का संकेत है, AI की सटीकता या पृष्ठ सही होने की संभावना नहीं। अंक, दशमलव और तिथियाँ मूल चित्र से जाँचें। पाठ बदलने से वह प्रमाणित नहीं होता।",
        )}
      </p>
      {quality.suspectTokens.length ? (
        <div className="comparison-actions">
          {quality.suspectTokens.map((w, i) => (
            <span className="pill amber" key={i}>
              {w.text} · {Math.round(w.confidence)}
            </span>
          ))}
        </div>
      ) : (
        <p className="small muted">
          {t(
            "No tokens crossed the review thresholds; OCR can still be wrong.",
            "कोई शब्द समीक्षा सीमा से नीचे नहीं था; OCR फिर भी गलत हो सकता है।",
          )}
        </p>
      )}
      <button
        className="text-button"
        onClick={() =>
          onSource({ passageId: page.id, quote: page.text.slice(0, 1700) })
        }
      >
        {t("Check original image / page", "मूल चित्र / पृष्ठ जाँचें")}
      </button>
      {needsOCRReview(page) || quality.reviewed ? (
        <label className="remember-control">
          <input
            type="checkbox"
            checked={quality.reviewed}
            onChange={(e) => onReview(e.target.checked)}
          />
          {t(
            "I checked this flagged page against the original and corrected any uncertain text.",
            "मैंने यह चिह्नित पृष्ठ मूल से जाँचा और अनिश्चित पाठ सुधारा।",
          )}
        </label>
      ) : null}
    </aside>
  );
}
