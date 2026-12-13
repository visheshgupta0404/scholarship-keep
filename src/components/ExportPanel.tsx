import { useUI } from "../ui-language";
import { evidencePacket } from "../../shared/evidence-packet";
import type { TaskStatus } from "../../shared/schema";
import type { ReviewCategory } from "../../shared/source-review";
import { useState } from "react";
import { ArrowRight, CalendarDays, Printer } from "lucide-react";
import type { Analysis, Language, SourceDocument } from "../../shared/schema";
import { calendarText, downloadFile } from "../exports";
export function ExportPanel({
  analysis: a,
  documents,
  lang,
  statuses,
  sourceLabels,
  onError,
  onNotice,
}: {
  analysis: Analysis;
  documents: SourceDocument[];
  lang: Language;
  statuses: Record<string, TaskStatus>;
  sourceLabels: Record<string, ReviewCategory>;
  onError: (s: string) => void;
  onNotice: (s: string) => void;
}) {
  const ui = useUI();
  const [draft, setDraft] = useState("");
  const count = a.requirements.filter(
    (r) => r.deadlineISO && !r.needsClarification,
  ).length;
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  function prepare() {
    const questions = [
      ...a.missing
        .filter(
          (m) =>
            !/Some source clauses remain unresolved|Source-review tasks preserve/.test(
              m.en,
            ),
        )
        .map((m) => m[lang]),
      ...a.requirements
        .filter((r) => r.origin === "source-review" || r.needsClarification)
        .map(
          (r) =>
            t(
              "Please explain how this clause applies and what action is needed: ",
              "कृपया बताएँ यह खंड कैसे लागू है और क्या करना होगा: ",
            ) + r.citations.map((c) => `“${c.quote}”`).join(" "),
        ),
    ];
    setDraft(
      lang === "en"
        ? `Dear Scholarship Office,\n\nI am reviewing ${a.title.en}. Please clarify:\n\n${questions.map((m) => "- " + m).join("\n")}\n\nPlease confirm which instructions apply if a revised notice conflicts with the original policy.\n\nThank you.`
        : `आदरणीय छात्रवृत्ति कार्यालय,\n\nमैं ${a.title.hi} की जानकारी देख रहा/रही हूँ। कृपया स्पष्ट करें:\n\n${questions.map((m) => "- " + m).join("\n")}\n\nयदि नई सूचना और पुरानी नीति में अंतर है तो कृपया लागू निर्देश की पुष्टि करें।\n\nधन्यवाद।`,
    );
  }
  return (
    <section className="panel export-panel">
      <span className="eyebrow">{ui("TAKE YOUR PLAN WITH YOU")}</span>
      <h2>{ui("Ready for your next step.")}</h2>
      <p className="muted">
        {ui(
          "Exports reflect the current analysed plan. A separately compared revised notice is not automatically applied.",
        )}
      </p>
      <p className="small muted">
        {ui(
          "Evidence exports contain interpreted text and source quotations, including unresolved clauses. Check for sensitive content before sharing. They are not official certificates.",
        )}
      </p>
      <div className="comparison-actions">
        <button className="button secondary" onClick={() => window.print()}>
          <Printer size={16} />
          {ui("Print / Save as PDF")}
        </button>
        <button
          className="button secondary"
          disabled={!count}
          onClick={() =>
            downloadFile(
              calendarText(a, documents, lang),
              "scholarship-keep-deadlines.ics",
              "text/calendar;charset=utf-8",
            )
          }
        >
          <CalendarDays size={16} />
          {t("Download calendar", "कैलेंडर डाउनलोड करें")} ({count})
        </button>
        <button
          className="button secondary"
          onClick={() =>
            downloadFile(
              JSON.stringify(
                evidencePacket(a, documents, lang, statuses, sourceLabels),
                null,
                2,
              ),
              "scholarship-keep-evidence.json",
              "application/json",
            )
          }
        >
          {ui("Download evidence packet")}
        </button>
        <button className="text-button" onClick={prepare}>
          {ui("Prepare clarification draft")}
          <ArrowRight size={15} />
        </button>
      </div>
      <p className="small muted">
        {ui(
          "Calendar events use full-day dates. No cutoff time or automatic reminder is inferred. Importing a revised plan may not remove older events; remove obsolete dates in your calendar.",
        )}
      </p>
      {draft ? (
        <div className="clarification-draft">
          <label htmlFor="draft">{ui("Edit your clarification message")}</label>
          <textarea
            id="draft"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={8}
          />
          <button
            className="text-button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(draft);
                onNotice(
                  ui("Draft copied. Review before sending. Nothing was sent."),
                );
              } catch {
                onError(ui("Please select and copy the draft manually."));
              }
            }}
          >
            {ui("Copy draft")}
          </button>
          <span className="small muted">
            {ui("Nothing is sent from this app.")}
          </span>
        </div>
      ) : null}
    </section>
  );
}
