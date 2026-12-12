import type { Citation, SourceDocument, Language } from "../../shared/schema";
import { inspectScopes } from "../../shared/scope";
import { Evidence } from "./Evidence";
export function ScopePanel({
  documents,
  lang = "en",
  onSource,
  acknowledged,
  onAcknowledge,
}: {
  documents: SourceDocument[];
  lang?: Language;
  onSource: (c: Citation) => void;
  acknowledged?: boolean;
  onAcknowledge?: (value: boolean) => void;
}) {
  const scope = inspectScopes(documents);
  const t = (en: string, hi: string) => (lang === "en" ? en : hi);
  if (!documents.length) return null;
  return (
    <section className="panel scope-panel">
      <h3>{t("Check document scope", "दस्तावेज़ का दायरा जाँचें")}</h3>
      <p className="small muted">
        {t(
          "Detected from document headings and explicit academic-year labels. Unknown fields stay unknown. An issue date does not establish the academic cycle.",
          "शीर्षक और स्पष्ट शैक्षणिक वर्ष से पहचान की गई है। अनजान जानकारी अनजान रहती है। जारी होने की तिथि शैक्षणिक वर्ष तय नहीं करती।",
        )}
      </p>
      {scope.scopes.map((s, i) => (
        <article key={s.id}>
          <strong>{documents[i].name}</strong>
          <dl>
            <dt>{t("Scholarship", "छात्रवृत्ति")}</dt>
            <dd>{s.name ?? "Not detected — check original"}</dd>
            <dt>{t("Academic cycle", "शैक्षणिक वर्ष")}</dt>
            <dd>{s.cycle ?? "Not detected or conflicting"}</dd>
            <dt>{t("Issue date", "जारी करने की तिथि")}</dt>
            <dd>{s.issueDate ?? "Not stated / not detected"}</dd>
            <dt>{t("Role", "भूमिका")}</dt>
            <dd>{s.role}</dd>
          </dl>
          <Evidence refs={s.evidence} documents={documents} onOpen={onSource} />
        </article>
      ))}
      {scope.status === "different" ? (
        <p role="alert" className="clarification-note">
          {t(
            "Different scholarship names or academic cycles detected. Do not merge their instructions.",
            "अलग छात्रवृत्ति या शैक्षणिक वर्ष मिले हैं। इनके निर्देश न मिलाएँ।",
          )}
        </p>
      ) : scope.status === "uncertain" ? (
        <p className="clarification-note">
          {t(
            "Scope is uncertain. Confirm identity and cycle using the originals or scholarship office.",
            "दायरा अनिश्चित है। मूल दस्तावेज़ या छात्रवृत्ति कार्यालय से पहचान और वर्ष की पुष्टि करें।",
          )}
        </p>
      ) : (
        <p className="small muted">
          {t(
            "Detected scope matches. This is a text check, not institutional confirmation.",
            "पहचाना गया दायरा मिलता है। यह पाठ की जाँच है, संस्थान की पुष्टि नहीं।",
          )}
        </p>
      )}
      {documents.length > 1 && scope.status === "uncertain" && onAcknowledge ? (
        <label className="remember-control">
          <input
            type="checkbox"
            checked={!!acknowledged}
            onChange={(e) => onAcknowledge(e.target.checked)}
          />
          {t(
            "I checked the original documents and confirmed they concern the same scholarship and cycle.",
            "मैंने मूल दस्तावेज़ देखकर पुष्टि की कि वे एक ही छात्रवृत्ति और वर्ष के हैं।",
          )}
        </label>
      ) : null}
    </section>
  );
}
