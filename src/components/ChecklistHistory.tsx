import { useUI } from "../ui-language";
import type { Analysis, Language, TaskStatus } from "../../shared/schema";
export type PreviousChecklist = {
  analysis: Analysis;
  statuses: Record<string, TaskStatus>;
};
export function ChecklistHistory({
  snapshot,
  lang,
}: {
  snapshot: PreviousChecklist;
  lang: Language;
}) {
  const ui = useUI();
  return (
    <details className="panel">
      <summary>
        {lang === "en"
          ? "Earlier checklist — historical, not current instructions"
          : "पिछली कार्यसूची — पुराना रिकॉर्ड, वर्तमान निर्देश नहीं"}
      </summary>
      <p className="small muted">
        {ui(
          "Kept in this session only. No previous completion is transferred into the new plan. Clearing or replacing the workspace removes this snapshot.",
        )}
      </p>
      {snapshot.analysis.requirements.map((r) => (
        <article key={r.id}>
          <strong>{r.title[lang]}</strong>
          <p>
            {ui("Previous status:")} {ui(snapshot.statuses[r.id] ?? "todo")}
          </p>
          <p>{r.action[lang]}</p>
          {r.citations.map((c, i) => (
            <blockquote key={i}>{c.quote}</blockquote>
          ))}
        </article>
      ))}
    </details>
  );
}
