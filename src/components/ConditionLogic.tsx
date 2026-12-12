import type {
  Citation,
  Language,
  Requirement,
  SourceDocument,
} from "../../shared/schema";
import { Evidence } from "./Evidence";
export function ConditionLogic({
  requirement,
  lang,
  documents,
  onOpen,
}: {
  requirement: Requirement;
  lang: Language;
  documents: SourceDocument[];
  onOpen?: (c: Citation) => void;
}) {
  if (requirement.origin === "source-review")
    return (
      <aside className="clarification-note">
        <strong>
          {lang === "en"
            ? "Unresolved — source review task, not an interpreted obligation"
            : "अनसुलझा — स्रोत समीक्षा का काम, व्याख्यायित शर्त नहीं"}
        </strong>
        {requirement.citations.map((c, i) => (
          <blockquote key={i}>{c.quote}</blockquote>
        ))}
      </aside>
    );
  if (!requirement.logic?.length) return null;
  return (
    <div className="condition-logic">
      {requirement.logic.map((g, i) => (
        <section key={i}>
          <strong>
            {g.operator === "all"
              ? lang === "en"
                ? "ALL of these (AND)"
                : "ये सभी (और)"
              : g.operator === "any"
                ? lang === "en"
                  ? "ONE of these alternatives (OR)"
                  : "इनमें से कोई एक (या)"
                : lang === "en"
                  ? "Only when this exception applies"
                  : "केवल यह अपवाद लागू होने पर"}
          </strong>
          <ul>
            {g.items.map((item, j) => (
              <li key={j}>
                {item[lang]}
                {item.citations?.length ? (
                  <small>
                    {item.citations.map((c, k) => (
                      <blockquote key={k}>{c.quote}</blockquote>
                    ))}
                  </small>
                ) : null}
              </li>
            ))}
          </ul>
          {g.approval === "not-automatic" ? (
            <p className="clarification-note">
              {lang === "en"
                ? "Approval is not automatic."
                : "स्वीकृति अपने आप नहीं मिलती।"}
            </p>
          ) : null}
          {onOpen ? (
            <Evidence
              refs={g.citations}
              documents={documents}
              onOpen={onOpen}
            />
          ) : (
            g.citations.map((c, j) => (
              <blockquote key={j}>{c.quote}</blockquote>
            ))
          )}
        </section>
      ))}
    </div>
  );
}
