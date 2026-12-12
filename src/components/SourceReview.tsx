import type {
  Analysis,
  Citation,
  Language,
  SourceDocument,
} from "../../shared/schema";
import { normalise } from "../../shared/grounding";

export function SourceReview({
  analysis,
  documents,
  lang,
  onSource,
}: {
  analysis: Analysis;
  documents: SourceDocument[];
  lang: Language;
  onSource: (c: Citation) => void;
}) {
  const refs = [
    ...analysis.summary,
    ...analysis.facts,
    ...analysis.requirements,
    ...analysis.concerns,
  ].flatMap((item) => item.citations);
  const sections = documents.flatMap((d) =>
    d.pages.flatMap((p) =>
      p.text
        .split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z0-9])/)
        .filter((text) => normalise(text).length >= 30)
        .map((text, i) => ({
          key: `${p.id}-${i}`,
          name: d.name,
          page: p.page,
          text,
          citation: { passageId: p.id, quote: text },
          linked: refs.some(
            (c) =>
              c.passageId === p.id &&
              (normalise(text).includes(normalise(c.quote)) ||
                normalise(c.quote).includes(normalise(text))),
          ),
        })),
    ),
  );
  const unlinked = sections.filter((s) => !s.linked);
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  return (
    <details className="panel source-review">
      <summary>
        {t("Source review", "स्रोत की समीक्षा")} · {unlinked.length}{" "}
        {t("passages without a linked quote", "खंडों का उद्धरण नहीं जुड़ा")}
      </summary>
      <p className="small muted">
        {t(
          "Check what the plan may have missed. These source passages have no matching quotation in the plan. Some may only be headings. A linked quotation does not prove complete or correct interpretation.",
          "देखें कि योजना में कुछ छूटा तो नहीं। इन स्रोत खंडों का उद्धरण योजना से नहीं जुड़ा है। कुछ केवल शीर्षक हो सकते हैं। उद्धरण मिलने का अर्थ पूरी या सही व्याख्या नहीं है।",
        )}
      </p>
      {unlinked.length ? (
        unlinked.map((s) => (
          <article key={s.key} className="source-review-item">
            <strong>
              {s.name} · {t("page", "पृष्ठ")} {s.page}
            </strong>
            <p>{s.text}</p>
            <button
              className="text-button"
              onClick={() => onSource(s.citation)}
            >
              {t("Read original page", "मूल पृष्ठ पढ़ें")}
            </button>
          </article>
        ))
      ) : (
        <p>
          {t(
            "Every passage has at least one linked quote. Still review the original wording.",
            "हर खंड का कम से कम एक उद्धरण जुड़ा है। फिर भी मूल शब्दों की समीक्षा करें।",
          )}
        </p>
      )}
    </details>
  );
}
