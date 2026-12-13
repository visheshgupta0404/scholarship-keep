import { useMemo, useState } from "react";
import type {
  Analysis,
  Citation,
  Language,
  SourceDocument,
} from "../../shared/schema";
import {
  reviewPassages,
  type ReviewCategory,
} from "../../shared/source-review";
const categories: Record<ReviewCategory, { en: string; hi: string }> = {
  action: { en: "Action extracted", hi: "कदम निकाला गया" },
  warning: { en: "Warning extracted", hi: "चेतावनी निकाली गई" },
  background: { en: "Background information", hi: "पृष्ठभूमि की जानकारी" },
  review: { en: "Needs review", hi: "समीक्षा ज़रूरी" },
};
export function SourceReview({
  analysis,
  documents,
  lang,
  onSource,
  classifications,
  onClassify,
}: {
  analysis: Analysis;
  documents: SourceDocument[];
  lang: Language;
  onSource: (c: Citation) => void;
  classifications: Record<string, ReviewCategory>;
  onClassify: (key: string, value: ReviewCategory) => void;
}) {
  const [onlyNeedsReview, setOnlyNeedsReview] = useState(false);
  const passages = useMemo(
    () => reviewPassages(analysis, documents),
    [analysis, documents],
  );
  const category = (key: string, fallback: ReviewCategory) =>
    classifications[key] ?? fallback;
  const pending = passages.filter(
    (p) => category(p.key, p.category) === "review",
  ).length;
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  return (
    <details className="panel source-review">
      <summary>
        {t("Source review", "स्रोत की समीक्षा")} · {pending}{" "}
        {t("passages need review", "खंडों की समीक्षा ज़रूरी")}
      </summary>
      <p className="small muted">
        {t(
          "Labels show quotation linkage, not proof of complete or correct interpretation. Reader changes apply to this workspace session and reset when source text changes.",
          "ये चिह्न उद्धरण का संबंध दिखाते हैं, पूरी या सही व्याख्या का प्रमाण नहीं। पाठक के बदलाव इस सत्र में रहते हैं और स्रोत बदलने पर हट जाते हैं।",
        )}
      </p>
      <label className="remember-control">
        <input
          type="checkbox"
          checked={onlyNeedsReview}
          onChange={(e) => setOnlyNeedsReview(e.target.checked)}
        />
        {t("Show only needs review", "केवल समीक्षा वाले खंड दिखाएँ")}
      </label>
      {passages
        .filter(
          (p) => !onlyNeedsReview || category(p.key, p.category) === "review",
        )
        .map((p) => (
          <article key={p.key} className="source-review-item">
            <strong>
              {p.name} · {t("page", "पृष्ठ")} {p.page}
            </strong>
            <p>{p.text}</p>
            <p className="small muted">
              {lang === "en"
                ? p.reason
                : p.action
                  ? "पूरा उद्धरण एक कदम से जुड़ा है; अर्थ की पुष्टि अभी भी ज़रूरी है।"
                  : p.actionable
                    ? "संभावित शर्त के लिए पूरे खंड से जुड़ा कदम नहीं मिला।"
                    : "यह स्रोत के आधार पर सुझाव है, पूर्णता का प्रमाण नहीं।"}{" "}
              {p.linkedOutputIds.length
                ? `${t("Linked actions:", "जुड़े कदम:")} ${p.linkedOutputIds.join(", ")}`
                : ""}
            </p>
            <span className="pill neutral">
              {classifications[p.key]
                ? t("Reader classification", "पाठक का चिह्न")
                : t("Suggested from quotes", "उद्धरण से सुझाया गया")}{" "}
              · {categories[category(p.key, p.category)][lang]}
            </span>
            <label>
              {t("Review classification", "समीक्षा चिह्न")}
              <select
                aria-label={`${t("Review classification:", "समीक्षा चिह्न:")} ${p.key}`}
                value={category(p.key, p.category)}
                onChange={(e) =>
                  onClassify(p.key, e.target.value as ReviewCategory)
                }
              >
                {(Object.keys(categories) as ReviewCategory[]).map((c) => (
                  <option value={c} key={c}>
                    {categories[c][lang]}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="text-button"
              onClick={() => onSource(p.citation)}
            >
              {t("Read original page", "मूल पृष्ठ पढ़ें")}
            </button>
          </article>
        ))}
    </details>
  );
}
