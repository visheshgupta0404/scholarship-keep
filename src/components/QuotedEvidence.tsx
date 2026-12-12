import type { Citation, Language, SourceDocument } from "../../shared/schema";
import { Evidence } from "./Evidence";
export function QuotedEvidence({
  citations,
  documents,
  lang,
  onOpen,
}: {
  citations: Citation[];
  documents: SourceDocument[];
  lang: Language;
  onOpen: (c: Citation) => void;
}) {
  if (!citations.length) return null;
  return (
    <div className="quoted-evidence">
      {citations.map((c, i) => {
        const doc = documents.find((d) =>
          d.pages.some((p) => p.id === c.passageId),
        );
        const page = doc?.pages.find((p) => p.id === c.passageId);
        return (
          <div key={`${c.passageId}-${i}`}>
            <blockquote>{c.quote}</blockquote>
            <p className="small muted">
              {lang === "en" ? "Original wording" : "मूल शब्द"} · {doc?.name} ·{" "}
              {lang === "en" ? "page" : "पृष्ठ"} {page?.page}
            </p>
            <Evidence refs={[c]} documents={documents} onOpen={onOpen} />
          </div>
        );
      })}
    </div>
  );
}
