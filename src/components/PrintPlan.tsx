import { useUI } from "../ui-language";
import { ConditionLogic } from "./ConditionLogic";
import type {
  Analysis,
  Language,
  SourceDocument,
  TaskStatus,
} from "../../shared/schema";
export function PrintPlan({
  analysis: a,
  documents,
  lang,
  statuses,
  mode,
}: {
  analysis: Analysis;
  documents: SourceDocument[];
  lang: Language;
  statuses: Record<string, TaskStatus>;
  mode: string | null;
}) {
  const ui = useUI();
  return (
    <article className="print-plan">
      <h1>{ui("Scholarship Keep · Renewal plan")}</h1>
      <p>
        {a.title[lang]} ·{" "}
        {mode === "example"
          ? ui("Fictional author-written example")
          : ui("AI-assisted interpretation; check original documents")}
      </p>
      <p>
        {ui(
          "Based on the current analysed document set. A separately compared update is not automatically applied.",
        )}
      </p>
      {a.requirements.map((r) => (
        <section key={r.id}>
          <h2>
            {statuses[r.id] === "done" ? "[x]" : "[ ]"} {r.title[lang]}
          </h2>
          <p>{ui(r.obligation)}</p>
          <p>{r.explanation[lang]}</p>
          <ConditionLogic requirement={r} lang={lang} documents={documents} />
          <p>
            <strong>{lang === "en" ? "Action:" : "कदम:"}</strong>{" "}
            {r.action[lang]}
          </p>
          {r.condition ? (
            <p>
              <strong>
                {lang === "en" ? "Condition / exception:" : "शर्त / अपवाद:"}
              </strong>{" "}
              {r.condition[lang]}
            </p>
          ) : null}
          <p>
            <strong>{lang === "en" ? "Evidence:" : "प्रमाण:"}</strong>{" "}
            {r.evidence?.[lang] ?? ui("Not stated")}
          </p>
          <p>
            <strong>{lang === "en" ? "Deadline:" : "अंतिम तिथि:"}</strong>{" "}
            {r.deadlineText ?? ui("Not stated")}
          </p>
          {r.consequence ? (
            <p>
              <strong>
                {lang === "en" ? "Stated consequence:" : "बताया गया परिणाम:"}
              </strong>{" "}
              {r.consequence[lang]}
            </p>
          ) : null}
          {r.citations.map((c, i) => {
            const d = documents.find((d) =>
              d.pages.some((p) => p.id === c.passageId),
            );
            const p = d?.pages.find((p) => p.id === c.passageId);
            return (
              <blockquote key={i}>
                {d?.name}, page {p?.page}: “{c.quote}”
              </blockquote>
            );
          })}
        </section>
      ))}
      <h2>{ui("Terms worth checking")}</h2>
      {a.concerns.map((c) => (
        <section key={c.id}>
          <p>
            <strong>{c.title[lang]}:</strong> {c.explanation[lang]}
          </p>
          {c.citations.map((ref, i) => {
            const doc = documents.find((d) =>
              d.pages.some((p) => p.id === ref.passageId),
            );
            const page = doc?.pages.find((p) => p.id === ref.passageId);
            return (
              <blockquote key={i}>
                {doc?.name}, page {page?.page}: “{ref.quote}”
              </blockquote>
            );
          })}
        </section>
      ))}
      <h2>{ui("Not stated / clarify")}</h2>
      <ul>
        {a.missing.map((m, i) => (
          <li key={i}>{m[lang]}</li>
        ))}
      </ul>
      <p>
        {ui(
          "Document explanation, not legal, financial or medical advice. Checklist completion is self-reported and does not approve renewal. Confirm requirements and decisions with the scholarship office.",
        )}
      </p>
    </article>
  );
}
