import { useUI } from "../ui-language";
import { useRetryCooldown } from "../useRetryCooldown";
import { ScopePanel } from "./ScopePanel";
import { PageRecovery } from "./PageRecovery";
import { OCRReview } from "./OCRReview";
import { checkOCRReviewed } from "../../shared/ocr-quality";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  GitCompareArrows,
  Upload,
  AlertTriangle,
} from "lucide-react";
import {
  type Citation,
  type Comparison,
  type Language,
  type SourceDocument,
} from "../../shared/schema";
import {
  pair,
  quotes,
  ref,
  updateDocument,
  updateText,
} from "../../shared/sample";
import { validateComparison } from "../../shared/grounding";
import { readFiles, type LocalFile } from "../documents";
import { checklistImpact } from "../../shared/update-impact";
import type { Analysis, TaskStatus } from "../../shared/schema";
import { compare } from "../api";
import { Evidence } from "./Evidence";
import { SourceDrawer } from "./SourceDrawer";

export function ComparisonPanel({
  original,
  analysis,
  statuses,
  originalPreviews,
  lang,
  example,
  onError,
  onRebuild,
}: {
  original: SourceDocument[];
  analysis: Analysis;
  statuses: Record<string, TaskStatus>;
  originalPreviews: LocalFile[];
  lang: Language;
  example: boolean;
  onError: (message: string) => void;
  onRebuild: (documents: SourceDocument[], previews: LocalFile[]) => boolean;
}) {
  const ui = useUI();
  const retrySeconds = useRetryCooldown();
  const [documents, setDocuments] = useState<SourceDocument[]>([]);
  const [previews, setPreviews] = useState<LocalFile[]>([]);
  const [result, setResult] = useState<Comparison | null>(null);
  const [busy, setBusy] = useState("");
  const [consent, setConsent] = useState(false);
  const [source, setSource] = useState<Citation | null>(null);
  const [impactReviewed, setImpactReviewed] = useState(false);
  const [prewritten, setPrewritten] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const version = useRef(0);
  const controller = useRef<AbortController | null>(null);
  function invalidate() {
    version.current++;
    controller.current?.abort();
    setBusy("");
    setConsent(false);
    setResult(null);
    setSource(null);
    setPrewritten(false);
    setImpactReviewed(false);
  }

  const previewRef = useRef(previews);
  previewRef.current = previews;
  useEffect(
    () => () => {
      version.current++;
      controller.current?.abort();
      previewRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    },
    [],
  );
  const all = [...original, ...documents];
  async function upload(files: File[]) {
    invalidate();
    const current = version.current;
    const request = new AbortController();
    controller.current = request;
    setBusy(ui("Reading revised documents…"));
    onError("");
    try {
      const r = await readFiles(
        files,
        (message) => {
          if (current === version.current) setBusy(message);
        },
        request.signal,
      );
      if (current !== version.current) {
        r.previews.forEach((p) => URL.revokeObjectURL(p.url));
        return;
      }
      previews.forEach((p) => URL.revokeObjectURL(p.url));
      setPreviews(r.previews);
      setDocuments(r.documents.map((d) => ({ ...d, role: "update" })));
      setResult(null);
      setConsent(false);
      setPrewritten(false);
    } catch (e) {
      if (current === version.current)
        onError(e instanceof Error ? e.message : "Could not read the update.");
    } finally {
      if (current === version.current) {
        setBusy("");
        if (input.current) input.current.value = "";
      }
    }
  }
  function demonstration() {
    invalidate();
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setPreviews([]);
    setDocuments([structuredClone(updateDocument)]);
    const notice = updateText.split("\n\n")[1];
    const c: Comparison = {
      applicability: "same-scope",
      explanation: pair(
        "The fictional notice explicitly replaces section 5 for the same scholarship and academic year. Other conditions remain unchanged.",
        "काल्पनिक सूचना उसी छात्रवृत्ति और शैक्षणिक वर्ष की धारा 5 को स्पष्ट रूप से बदलती है। अन्य शर्तें नहीं बदलतीं।",
      ),
      changes: [
        {
          id: "deadline-update",
          type: "changed",
          title: pair(
            "Submission deadline extended",
            "जमा करने की अंतिम तिथि बढ़ी",
          ),
          explanation: pair(
            "15 January 2027 → 22 January 2027. The update explicitly replaces only the submission section.",
            "15 January 2027 → 22 January 2027। अपडेट केवल आवेदन जमा करने की धारा को बदलता है।",
          ),
          before: ref("deadline"),
          after: [{ passageId: "update-p1", quote: notice }],
          requiresClarification: false,
        },
      ],
    };
    setResult(validateComparison(c, original, [updateDocument]));
    setPrewritten(true);
  }
  async function run() {
    if (busy || !consent) return;
    const current = ++version.current;
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setImpactReviewed(false);
    setResult(null);
    onError("");
    setBusy(ui("Checking scope, changes and conflicting instructions…"));
    try {
      checkOCRReviewed(documents);
      const result = await compare(original, documents, request.signal);
      if (current !== version.current) return;
      setResult(result);
      setPrewritten(false);
    } catch (e) {
      if (current === version.current)
        onError(e instanceof Error ? e.message : "Comparison failed.");
    } finally {
      if (current === version.current) setBusy("");
    }
  }
  return (
    <section className="panel comparison-panel">
      <span className="eyebrow">
        <GitCompareArrows size={16} />
        {ui("WHEN INSTRUCTIONS CHANGE")}
      </span>
      <h2>{ui("What changed in the new notice?")}</h2>
      <p className="muted">
        {ui(
          "Compare against your original documents. A newer upload does not automatically replace an earlier rule.",
        )}
      </p>
      <input
        ref={input}
        className="visually-hidden"
        type="file"
        aria-label={ui("Upload revised notice")}
        accept="application/pdf,image/png,image/jpeg"
        multiple
        onChange={(e) => {
          if (e.target.files?.length) void upload(Array.from(e.target.files));
        }}
      />
      <div className="comparison-actions">
        <button
          className="button secondary"
          disabled={!!busy}
          onClick={() => input.current?.click()}
        >
          <Upload size={16} />
          {ui("Upload revised notice")}
        </button>
        {example ? (
          <button
            className="text-button"
            disabled={!!busy}
            onClick={demonstration}
          >
            {ui("Explore the prewritten update")}
            <ArrowRight size={15} />
          </button>
        ) : null}
        <a
          href="/samples/udaya-revised-notice.pdf"
          download
          className="text-button"
        >
          {ui("Download fictional update")}
        </a>
      </div>
      {busy ? <p role="status">{busy}</p> : null}
      {documents.length ? (
        <>
          <ScopePanel lang={lang} documents={all} onSource={setSource} />
          <div className="review-document">
            {documents.map((d, di) => (
              <div key={d.id}>
                <div className="document-heading">
                  <strong>{d.name}</strong>
                </div>
                {d.pages.map((p, pi) => (
                  <details key={p.id}>
                    <summary>
                      {ui("Review new notice · page")} {p.page}
                    </summary>
                    <label
                      className="visually-hidden"
                      htmlFor={`update-${p.id}`}
                    >
                      {ui("Revised notice text page")} {p.page}
                    </label>
                    <PageRecovery
                      page={p}
                      preview={previews.find((f) => f.documentId === d.id)}
                      onError={onError}
                      onReplace={(next) => {
                        invalidate();
                        const copy = structuredClone(documents);
                        copy[di].pages[pi] = next;
                        setDocuments(copy);
                      }}
                    />
                    <OCRReview
                      lang={lang}
                      page={p}
                      onSource={setSource}
                      onReview={(value) => {
                        invalidate();
                        const copy = structuredClone(documents);
                        if (copy[di].pages[pi].ocrQuality)
                          copy[di].pages[pi].ocrQuality!.reviewed = value;
                        setDocuments(copy);
                        setResult(null);
                      }}
                    />
                    <textarea
                      id={`update-${p.id}`}
                      className="extracted-text"
                      value={p.text}
                      onChange={(e) => {
                        invalidate();
                        const copy = structuredClone(documents);
                        copy[di].pages[pi].text = e.target.value;
                        if (copy[di].pages[pi].ocrQuality)
                          copy[di].pages[pi].ocrQuality!.reviewed = false;
                        setDocuments(copy);
                        setResult(null);
                        setPrewritten(false);
                      }}
                    />
                  </details>
                ))}
              </div>
            ))}
          </div>
          <label className="remember-control">
            <input
              type="checkbox"
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
            />
            {ui(
              "I reviewed the new text. It is public or fictional, with no personal or confidential information. Reviewed text is sent to the same AI provider.",
            )}
          </label>
          <button
            className="button primary"
            disabled={!consent || !!busy || retrySeconds > 0}
            onClick={() => void run()}
          >
            {ui("Compare with live AI")}
            <ArrowRight size={16} />
          </button>
        </>
      ) : null}
      {result ? (
        <div className="comparison-result">
          <span
            className={`pill ${result.applicability === "same-scope" ? "neutral" : "amber"}`}
          >
            {prewritten
              ? "Author-written example · not live AI"
              : `${ui("Live comparison")} · ${ui(result.applicability)}`}
          </span>
          <p>{result.explanation[lang]}</p>
          {result.changes.map((c) => (
            <article className="change-card" key={c.id}>
              <div className="section-heading">
                <h3>{c.title[lang]}</h3>
                <span className="pill amber">{ui(c.type)}</span>
              </div>
              <p>{c.explanation[lang]}</p>
              <div className="before-after">
                <div>
                  <strong>{ui("Original evidence")}</strong>
                  {c.before.map((r, i) => (
                    <blockquote key={i}>{r.quote}</blockquote>
                  ))}
                  <Evidence
                    refs={c.before}
                    documents={all}
                    onOpen={setSource}
                  />
                </div>
                <div>
                  <strong>{ui("New evidence")}</strong>
                  {c.after.map((r, i) => (
                    <blockquote key={i}>{r.quote}</blockquote>
                  ))}
                  <Evidence refs={c.after} documents={all} onOpen={setSource} />
                </div>
              </div>
              {c.requiresClarification ? (
                <p className="clarification-note">
                  <AlertTriangle size={15} />
                  {ui(
                    "Confirm with the scholarship office before relying on this change.",
                  )}
                </p>
              ) : null}
            </article>
          ))}
          <section className="panel">
            <h3>
              {lang === "en"
                ? "What changed in my checklist?"
                : "मेरी कार्यसूची में क्या बदला?"}
            </h3>
            <p className="small muted">
              {ui(
                "Matches use quoted source overlap, not task titles. No linked change does not prove a task is unchanged. New clauses without an old task still need review below.",
              )}
            </p>
            {checklistImpact(analysis, result, statuses).map((row) => (
              <article className="change-card" key={row.task.id}>
                <strong>{row.task.title[lang]}</strong>
                <p>
                  {ui("Previous status:")} {ui(row.previousStatus)} ·{" "}
                  {row.reviewAgain
                    ? ui("Review again")
                    : ui("No linked change found — check source")}
                  {row.uncertain
                    ? ui(" · applicability needs clarification")
                    : ""}
                </p>
                {row.changes.map((change) => (
                  <div key={change.id}>
                    <p>{change.explanation[lang]}</p>
                    {change.before.map((c, i) => (
                      <blockquote key={`b${i}`}>
                        {ui("Before:")} {c.quote}
                      </blockquote>
                    ))}
                    {change.after.map((c, i) => (
                      <blockquote key={`a${i}`}>
                        {ui("After:")} {c.quote}
                      </blockquote>
                    ))}
                  </div>
                ))}
              </article>
            ))}
            <label className="remember-control">
              <input
                type="checkbox"
                checked={impactReviewed}
                onChange={(e) => setImpactReviewed(e.target.checked)}
              />
              {ui(
                "I reviewed checklist impact. A successful rebuild resets completion. Until then I can return to the earlier plan, whose instructions may be superseded.",
              )}
            </label>
          </section>
          <p className="small muted">
            {ui(
              "The original plan and its calendar dates have not been overwritten. Confirm applicability before using a revised deadline.",
            )}
          </p>
          {result.applicability === "same-scope" &&
          !result.changes.some((c) => c.requiresClarification) ? (
            <button
              className="button secondary"
              disabled={!impactReviewed}
              onClick={() => {
                if (onRebuild(documents, previews)) previewRef.current = [];
              }}
            >
              {ui("Review documents and rebuild plan")}
              <ArrowRight size={16} />
            </button>
          ) : (
            <p className="clarification-note">
              {ui(
                "Resolve applicability or conflicting instructions with the scholarship office before rebuilding.",
              )}
            </p>
          )}
        </div>
      ) : null}
      {source ? (
        <SourceDrawer
          citation={source}
          documents={all}
          previews={[...originalPreviews, ...previews]}
          onClose={() => setSource(null)}
        />
      ) : null}
    </section>
  );
}
