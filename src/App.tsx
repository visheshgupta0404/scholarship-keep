import { useRetryCooldown } from "./useRetryCooldown";
import { QuotedEvidence } from "./components/QuotedEvidence";
import { ScopePanel } from "./components/ScopePanel";
import {
  ChecklistHistory,
  type PreviousChecklist,
} from "./components/ChecklistHistory";
import { PageRecovery } from "./components/PageRecovery";
import { OCRReview } from "./components/OCRReview";
import { checkScopeForAnalysis } from "../shared/scope";
import { checkOCRReviewed } from "../shared/ocr-quality";
import { reviewPassages, type ReviewCategory } from "../shared/source-review";
import { ConditionLogic } from "./components/ConditionLogic";
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  FileText,
  GraduationCap,
  Languages,
  LayoutDashboard,
  ListChecks,
  LoaderCircle,
  LockKeyhole,
  MessageCircle,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  AlertTriangle,
  X,
} from "lucide-react";
import {
  type Analysis,
  type Answer,
  type Citation,
  type Language,
  type SourceDocument,
  type TaskStatus,
} from "../shared/schema";
import { checkDocuments, validateAnalysis } from "../shared/grounding";
import type { LocalFile } from "./documents";
import { saveLocal, restoreLocal, clearLocal } from "./persistence";
import { Evidence } from "./components/Evidence";
import { SourceDrawer } from "./components/SourceDrawer";
const ComparisonPanel = lazy(() =>
  import("./components/ComparisonPanel").then((m) => ({
    default: m.ComparisonPanel,
  })),
);
import { ExportPanel } from "./components/ExportPanel";
import { PrintPlan } from "./components/PrintPlan";
import { ReadingTools } from "./components/ReadingTools";
import { SourceReview } from "./components/SourceReview";
import "./app.css";

type Tab =
  | "overview"
  | "requirements"
  | "checklist"
  | "questions"
  | "documents"
  | "compare";
type Workspace = {
  documents: SourceDocument[];
  analysis: Analysis | null;
  statuses: Record<string, TaskStatus>;
  mode: "example" | "live" | null;
  model: string;
};
const empty: Workspace = {
  documents: [],
  analysis: null,
  statuses: {},
  mode: null,
  model: "",
};
function reducer(
  state: Workspace,
  action: { type: "patch"; patch: Partial<Workspace> } | { type: "clear" },
) {
  return action.type === "clear" ? empty : { ...state, ...action.patch };
}
const labels = {
  en: {
    overview: "Overview",
    requirements: "Requirements",
    checklist: "My checklist",
    questions: "Ask a question",
    documents: "Documents",
    compare: "Compare update",
  },
  hi: {
    overview: "एक नज़र में",
    requirements: "आवश्यक शर्तें",
    checklist: "मेरी कार्यसूची",
    questions: "सवाल पूछें",
    documents: "दस्तावेज़",
    compare: "नई सूचना की तुलना",
  },
};
const nav = [
  { id: "overview", icon: LayoutDashboard },
  { id: "requirements", icon: BookOpen },
  { id: "checklist", icon: ListChecks },
  { id: "questions", icon: MessageCircle },
  { id: "documents", icon: FileText },
  { id: "compare", icon: RotateCcw },
] as const;

export default function App() {
  const retrySeconds = useRetryCooldown();
  const [previousChecklist, setPreviousChecklist] =
    useState<PreviousChecklist | null>(null);
  const [state, dispatch] = useReducer(reducer, empty);
  const [lang, setLang] = useState<Language>("en");
  const [tab, setTab] = useState<Tab>("overview");
  const [simple, setSimple] = useState(false);
  const [sourceLabels, setSourceLabels] = useState<
    Record<string, ReviewCategory>
  >({});
  const [previews, setPreviews] = useState<LocalFile[]>([]);
  const [source, setSource] = useState<Citation | null>(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [consent, setConsent] = useState(false);
  const [remember, setRemember] = useState(false);
  const [canRestore, setCanRestore] = useState(false);
  const [health, setHealth] = useState<boolean | null>(null);
  const [question, setQuestion] = useState("");
  const [verifyAnswer, setVerifyAnswer] = useState(false);
  const [scopeAcknowledged, setScopeAcknowledged] = useState(false);
  const [answers, setAnswers] = useState<
    { question: string; answer: Answer }[]
  >([]);
  const cache = useRef(new Map<string, Answer>());
  const controller = useRef<AbortController | null>(null);
  const workVersion = useRef(0);
  const uploadRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef(previews);
  previewRef.current = previews;
  const a = state.analysis;
  const docs = state.documents;
  const sourcePassages = useMemo(
    () => (a ? reviewPassages(a, docs) : []),
    [a, docs],
  );
  useEffect(() => {
    setSourceLabels({});
    setScopeAcknowledged(false);
    setConsent(false);
    setSource(null);
  }, [docs]);
  const completed =
    a?.requirements.filter((r) => state.statuses[r.id] === "done").length ?? 0;
  const total = a?.requirements.length ?? 0;
  const patch = (patch: Partial<Workspace>) =>
    dispatch({ type: "patch", patch });
  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((r) => r.json() as Promise<{ aiConfigured: boolean }>)
      .then((v) => {
        if (active) setHealth(Boolean(v.aiConfigured));
      })
      .catch(() => {
        if (active) setHealth(false);
      });
    restoreLocal()
      .then((v) => {
        if (active) setCanRestore(Boolean(v));
      })
      .catch(() => {});
    return () => {
      active = false;
      workVersion.current++;
      controller.current?.abort();
      previewRef.current.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (remember && docs.length)
      saveLocal(state).catch((e) => setError(e.message));
  }, [remember, state]);
  function invalidateWork() {
    workVersion.current++;
    controller.current?.abort();
    controller.current = null;
    setBusy("");
  }
  const resetPreviews = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    setPreviews([]);
  };
  async function sample() {
    invalidateWork();
    const version = workVersion.current;
    try {
      const { sampleAnalysis, sampleDocuments } =
        await import("../shared/sample");
      if (version !== workVersion.current) return;
      resetPreviews();
      setPreviousChecklist(null);
      patch({
        documents: structuredClone(sampleDocuments),
        analysis: validateAnalysis(
          structuredClone(sampleAnalysis),
          sampleDocuments,
        ),
        statuses: {},
        mode: "example",
        model: "Author-written example",
      });
      setTab("overview");
      setAnswers([]);
      cache.current.clear();
      setError("");
      setNotice(
        "Fictional example loaded. This plan is prewritten, not live AI output.",
      );
    } catch {
      if (version === workVersion.current)
        setError("Could not load the example. Please try again.");
    }
  }
  async function upload(files: File[]) {
    invalidateWork();
    const version = workVersion.current;
    const request = new AbortController();
    controller.current = request;
    setError("");
    setNotice("");
    setBusy("Reading documents…");
    try {
      const { readFiles } = await import("./documents");
      request.signal.throwIfAborted();
      const r = await readFiles(
        files,
        (message) => {
          if (version === workVersion.current) setBusy(message);
        },
        request.signal,
      );
      if (version !== workVersion.current) {
        r.previews.forEach((p) => URL.revokeObjectURL(p.url));
        return;
      }
      resetPreviews();
      setPreviews(r.previews);
      patch({
        documents: r.documents,
        analysis: null,
        statuses: {},
        mode: null,
        model: "",
      });
      setAnswers([]);
      cache.current.clear();
      setConsent(false);
      setPreviousChecklist(null);
      setTab("documents");
    } catch (e) {
      if (version === workVersion.current)
        setError(
          e instanceof Error ? e.message : "Could not read the documents.",
        );
    } finally {
      if (version === workVersion.current) {
        setBusy("");
        if (uploadRef.current) uploadRef.current.value = "";
      }
    }
  }
  async function build() {
    if (!consent || busy) return;
    invalidateWork();
    const version = workVersion.current;
    setError("");
    setBusy("Reading conditions and checking source evidence…");
    controller.current = new AbortController();
    try {
      checkDocuments(docs);
      checkOCRReviewed(docs);
      checkScopeForAnalysis(docs, scopeAcknowledged);
      const api = await import("./api");
      if (version !== workVersion.current) return;
      const r = await api.analyse(
        docs,
        controller.current.signal,
        scopeAcknowledged,
      );
      if (version !== workVersion.current) return;
      patch({
        analysis: r.data,
        statuses: {},
        mode: "live",
        model: r.provenance.model,
      });
      setTab("overview");
      setAnswers([]);
      cache.current.clear();
      setHealth(true);
    } catch (e) {
      if (version === workVersion.current)
        setError(e instanceof Error ? e.message : "Analysis failed.");
    } finally {
      if (version === workVersion.current) setBusy("");
    }
  }
  async function ask(value: string) {
    const q = value.trim();
    if (!q || busy) return;
    setError("");
    const key = JSON.stringify([docs, q.toLowerCase(), verifyAnswer]);
    const saved = cache.current.get(key);
    if (saved) {
      setAnswers((v) => [...v, { question: q, answer: saved }]);
      setQuestion("");
      return;
    }
    invalidateWork();
    const version = workVersion.current;
    setBusy("Checking your question against the source…");
    controller.current = new AbortController();
    try {
      const api = await import("./api");
      if (version !== workVersion.current) return;
      const answer = await api.ask(
        q,
        docs,
        controller.current.signal,
        verifyAnswer,
        scopeAcknowledged,
      );
      if (version !== workVersion.current) return;
      cache.current.set(key, answer);
      setAnswers((v) => [...v, { question: q, answer }]);
      setQuestion("");
    } catch (e) {
      if (version === workVersion.current)
        setError(e instanceof Error ? e.message : "Could not answer.");
    } finally {
      if (version === workVersion.current) setBusy("");
    }
  }
  async function restore() {
    invalidateWork();
    const version = workVersion.current;
    try {
      const saved = (await restoreLocal()) as Workspace | null;
      if (!saved || version !== workVersion.current) return;
      const { documentSchema, analysisSchema } =
        await import("../shared/schema");
      if (version !== workVersion.current) return;
      const documents = saved.documents.map((d) => documentSchema.parse(d));
      checkDocuments(documents);
      const analysis = saved.analysis
        ? validateAnalysis(analysisSchema.parse(saved.analysis), documents)
        : null;
      resetPreviews();
      setPreviousChecklist(null);
      patch({
        ...saved,
        documents,
        analysis,
        statuses: Object.fromEntries(
          Object.entries(saved.statuses || {}).filter(([, v]) =>
            ["todo", "doing", "done"].includes(v),
          ),
        ),
      });
      setRemember(true);
      setTab(analysis ? "overview" : "documents");
      setNotice(
        "Text and plan restored. Original file previews are not saved.",
      );
    } catch {
      if (version === workVersion.current)
        setError(
          "Saved workspace is invalid. Please upload your documents again.",
        );
    }
  }
  async function clear() {
    if (
      !window.confirm(
        "Clear this workspace and all saved app data on this device?",
      )
    )
      return;
    invalidateWork();
    const version = workVersion.current;
    try {
      setRemember(false);
      resetPreviews();
      setPreviousChecklist(null);
      dispatch({ type: "clear" });
      setAnswers([]);
      setSource(null);
      cache.current.clear();
      setRemember(false);
      setCanRestore(false);
      setConsent(false);
      setTab("overview");
      setError("");
      await clearLocal();
      if (version === workVersion.current)
        setNotice(
          "Workspace cleared. This does not delete AI-provider processing records.",
        );
    } catch {
      if (version === workVersion.current)
        setError("Unable to clear saved local data.");
    }
  }
  function editDoc(di: number, pi: number, value: string) {
    invalidateWork();
    const documents = structuredClone(docs);
    documents[di].pages[pi].text = value;
    if (documents[di].pages[pi].ocrQuality)
      documents[di].pages[pi].ocrQuality!.reviewed = false;
    patch({ documents, analysis: null, mode: null });
    cache.current.clear();
    setAnswers([]);
  }
  const refs = (citations: Citation[]) => (
    <Evidence refs={citations} documents={docs} onOpen={setSource} />
  );
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to workspace
      </a>
      <header className="topbar">
        <a className="brand" href="#main">
          <span className="brand-symbol">
            <GraduationCap size={24} />
          </span>
          <span>
            scholarship<span className="brand-light">keep</span>
            <small>MAKE EVERY CONDITION COUNT</small>
          </span>
        </a>
        <div className="header-right">
          <span className="privacy-chip">
            <LockKeyhole size={13} />
            No sign-up. Your workspace.
          </span>
          <div className="language-control" aria-label="Explanation language">
            <Languages size={15} />
            {(["en", "hi"] as Language[]).map((l) => (
              <button
                key={l}
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
              >
                {l === "en" ? "English" : "हिन्दी"}
              </button>
            ))}
          </div>
        </div>
      </header>
      {error ? (
        <div className="alert error" role="alert">
          <AlertTriangle size={18} />
          <span>{error}</span>
          <button
            aria-label="Dismiss error"
            className="icon-button"
            onClick={() => setError("")}
          >
            <X size={16} />
          </button>
        </div>
      ) : null}
      {notice ? (
        <div className="alert notice" role="status">
          <CheckCircle2 size={17} />
          <span>{notice}</span>
          <button
            aria-label="Dismiss notification"
            className="icon-button"
            onClick={() => setNotice("")}
          >
            <X size={16} />
          </button>
        </div>
      ) : null}
      {busy ? (
        <div className="busy-banner" role="status">
          <LoaderCircle size={18} className="spin" />
          {busy}
        </div>
      ) : null}
      <input
        ref={uploadRef}
        className="visually-hidden"
        aria-label="Upload scholarship documents"
        type="file"
        multiple
        accept="application/pdf,image/png,image/jpeg"
        disabled={Boolean(busy)}
        onChange={(e) => {
          if (e.target.files?.length) void upload(Array.from(e.target.files));
        }}
      />
      {!docs.length ? (
        <main id="main" className="start-main">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="dot" />
              FROM FINE PRINT TO NEXT STEPS
            </span>
            <h1>
              Your scholarship.
              <br />
              Every condition.
              <br />
              <span>A clear next step.</span>
            </h1>
            <p className="hero-description">
              Turn renewal documents into a plan you can actually follow.
              Understand the conditions, gather what’s needed, and keep the
              source in sight.
            </p>
            <div className="hero-actions">
              <button
                className="button primary"
                disabled={!!busy}
                onClick={() => uploadRef.current?.click()}
              >
                <Upload size={18} />
                Analyse documents
                <ArrowRight size={17} />
              </button>
              <button
                className="button secondary"
                disabled={!!busy}
                onClick={sample}
              >
                Explore the fictional sample
                <ArrowUpRight size={16} />
              </button>
            </div>
            <p className="small muted">
              PDF, JPG or PNG · English + Hindi · No account needed
            </p>
            {canRestore ? (
              <button className="text-button" onClick={() => void restore()}>
                <RotateCcw size={15} />
                Restore saved workspace
              </button>
            ) : null}
            <div className="privacy-note">
              <ShieldCheck size={21} />
              <p>
                <strong>Public or fictional documents only.</strong> Review the
                text before analysis. Do not include personal letters, IDs, bank
                details or confidential information.
              </p>
            </div>
          </div>
          <div className="hero-preview">
            <div className="preview-top">
              <FileText size={20} />
              <strong>From a clause to a clear action</strong>
              <span className="pill neutral">Illustration</span>
            </div>
            <div className="paper-excerpt">
              <span className="eyebrow">THE DOCUMENT SAYS</span>
              <p>
                “Attach the transcript{" "}
                <mark>AND an attendance certificate</mark> signed by the
                department.”
              </p>
              <span className="small muted">Fictional policy · page 1</span>
            </div>
            <div className="connector">↓</div>
            <div className="preview-action">
              <span className="square-check">
                <Check size={17} />
              </span>
              <div>
                <span className="eyebrow">YOUR NEXT STEP</span>
                <h3>Gather both documents</h3>
                <p>
                  A transcript alone isn’t enough. Get the attendance
                  certificate signed too.
                </p>
                <span className="source-match">
                  <BookOpen size={13} />
                  Evidence attached
                </span>
              </div>
            </div>
            <div className="preview-footer">
              <span>समझें, अपनी भाषा में</span>
              <span>Original files stay in your browser</span>
            </div>
          </div>
          <div className="start-bottom">
            {[
              [
                "01",
                "Read the conditions",
                "Plain words, without losing the exceptions.",
              ],
              [
                "02",
                "See what to do",
                "Requirements become an actionable checklist.",
              ],
              [
                "03",
                "Check the evidence",
                "Every important claim leads to its source.",
              ],
            ].map(([n, title, body]) => (
              <div key={n}>
                <span className="step-number">{n}</span>
                <strong>{title}</strong>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </main>
      ) : (
        <div className="app-shell">
          <aside className="sidebar">
            <div className="workspace-label">
              <span className="eyebrow">YOUR WORKSPACE</span>
              <strong>Renewal, organised.</strong>
            </div>
            <nav aria-label="Workspace navigation">
              {nav.map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  className={`nav-item ${tab === id ? "active" : ""}`}
                  aria-current={tab === id ? "page" : undefined}
                  onClick={() => setTab(id)}
                >
                  <Icon size={18} />
                  {labels[lang][id]}
                  {id === "checklist" && total ? (
                    <span className="nav-count">
                      {completed}/{total}
                    </span>
                  ) : null}
                </button>
              ))}
            </nav>
            <div className="sidebar-docs">
              <span className="eyebrow">SOURCE DOCUMENTS</span>
              {docs.map((d) => (
                <button
                  key={d.id}
                  className="sidebar-document"
                  onClick={() => setTab("documents")}
                >
                  <FileText size={16} />
                  <span>
                    {d.name}
                    <small>
                      {d.pages.length} pages · {d.role}
                    </small>
                  </span>
                </button>
              ))}
              <button
                className="text-button"
                disabled={!!busy}
                onClick={() => uploadRef.current?.click()}
              >
                <Plus size={15} />
                Replace document set
              </button>
            </div>
            <div className="sidebar-bottom">
              <label className="remember-control">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={async (e) => {
                    setRemember(e.target.checked);
                    if (!e.target.checked) {
                      try {
                        await clearLocal();
                        setCanRestore(false);
                      } catch {
                        setError("Could not remove saved local data.");
                      }
                    }
                  }}
                />
                Save text and plan on this device
              </label>
              <p className="small muted">
                Off by default. Original files are not saved.
              </p>
              <button className="clear-button" onClick={() => void clear()}>
                <Trash2 size={15} />
                Clear workspace
              </button>
            </div>
          </aside>
          <main id="main" className="workspace-main">
            {retrySeconds > 0 ? (
              <p className="alert" role="status">
                AI retry available in {retrySeconds}s. Your drafts, source text
                and checklist remain available.
              </p>
            ) : null}
            <div className="breadcrumb">
              My workspace
              <ChevronRight size={13} />
              {labels[lang][tab]}
            </div>
            <div className="page-heading">
              <div>
                <span className="eyebrow">YOUR NEXT CHAPTER, MADE CLEAR</span>
                <h1>
                  {tab === "overview"
                    ? lang === "en"
                      ? "Your renewal, in focus."
                      : "नवीनीकरण, अब स्पष्ट।"
                    : labels[lang][tab]}
                </h1>
                <p className="muted">
                  {a
                    ? a.title[lang]
                    : "Review your documents before building a plan."}
                </p>
              </div>
              <span
                className={`pill ${state.mode === "example" ? "amber" : "neutral"}`}
              >
                {state.mode === "example"
                  ? "Fictional example · prewritten"
                  : state.mode === "live"
                    ? "Live AI analysis"
                    : "Awaiting analysis"}
              </span>
            </div>
            {state.mode === "example" ? (
              <div className="example-banner">
                <Sparkles size={17} />
                <p>
                  <strong>Author-written demonstration.</strong> Upload a
                  document and run analysis to test live AI. This example is not
                  a model result.
                </p>
                <a href="/samples/udaya-renewal-policy.pdf" download>
                  Download sample
                  <ArrowUpRight size={14} />
                </a>
              </div>
            ) : null}
            {tab === "documents" ? (
              <section className="panel">
                <div className="section-heading">
                  <h2>Check what was read.</h2>
                  <span className="pill neutral">
                    {docs.reduce((n, d) => n + d.pages.length, 0)} pages
                  </span>
                </div>
                <p className="muted">
                  Check numbers, dates and exceptions, especially on scanned
                  pages. Editing the text invalidates the old plan.
                </p>
                {docs.map((d, di) => (
                  <div className="review-document" key={d.id}>
                    <div className="document-heading">
                      <FileText size={18} />
                      <strong>{d.name}</strong>
                      <label>
                        Role
                        <select
                          value={d.role}
                          onChange={(e) => {
                            invalidateWork();
                            const documents = structuredClone(docs);
                            documents[di].role = e.target
                              .value as SourceDocument["role"];
                            patch({ documents, analysis: null, mode: null });
                          }}
                        >
                          <option value="policy">Policy</option>
                          <option value="award">Award conditions</option>
                          <option value="notice">Renewal notice</option>
                          <option value="update">Revised notice</option>
                        </select>
                      </label>
                    </div>
                    {d.pages.map((p, pi) => (
                      <details key={p.id} open={di === 0 && pi === 0}>
                        <summary>
                          Page {p.page}
                          <span className="pill neutral">
                            {p.method === "ocr"
                              ? "OCR · review required"
                              : p.method === "sample"
                                ? "Fictional sample"
                                : "Text PDF"}
                          </span>
                        </summary>
                        <label className="visually-hidden" htmlFor={p.id}>
                          Extracted text for page {p.page}
                        </label>
                        <PageRecovery
                          page={p}
                          preview={previews.find((f) => f.documentId === d.id)}
                          onError={setError}
                          onReplace={(next) => {
                            invalidateWork();
                            const documents = structuredClone(docs);
                            documents[di].pages[pi] = next;
                            patch({ documents, analysis: null, mode: null });
                            cache.current.clear();
                            setAnswers([]);
                            setConsent(false);
                          }}
                        />
                        <OCRReview
                          lang={lang}
                          page={p}
                          onSource={setSource}
                          onReview={(value) => {
                            invalidateWork();
                            const documents = structuredClone(docs);
                            if (documents[di].pages[pi].ocrQuality)
                              documents[di].pages[pi].ocrQuality!.reviewed =
                                value;
                            patch({ documents });
                          }}
                        />
                        <textarea
                          id={p.id}
                          className="extracted-text"
                          value={p.text}
                          onChange={(e) => editDoc(di, pi, e.target.value)}
                        />
                      </details>
                    ))}
                  </div>
                ))}
                <ScopePanel
                  lang={lang}
                  documents={docs}
                  onSource={setSource}
                  acknowledged={scopeAcknowledged}
                  onAcknowledge={setScopeAcknowledged}
                />
                <div className="analysis-consent">
                  <label>
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={(e) => setConsent(e.target.checked)}
                    />
                    I reviewed the text. It is public or fictional and contains
                    no personal, sensitive or confidential information.
                  </label>
                  <p className="small muted">
                    Reviewed text is sent to Google’s unpaid Gemini API and may
                    be used to improve products. Original files stay in this
                    browser.{" "}
                    <a
                      href="https://aistudio.google.com/docs/terms#data-use-unpaid"
                      target="_blank"
                      rel="noreferrer"
                    >
                      Provider terms
                    </a>
                  </p>
                </div>
                <div className="review-actions">
                  <button
                    className="button primary"
                    disabled={!!busy || !consent || retrySeconds > 0}
                    onClick={() => void build()}
                  >
                    <Sparkles size={17} />
                    Build my renewal plan
                    <ArrowRight size={17} />
                  </button>
                  {health === false ? (
                    <span className="small muted">
                      Live analysis is not configured yet.
                    </span>
                  ) : null}
                </div>
              </section>
            ) : null}
            {a &&
            sourcePassages.some(
              (p) =>
                p.actionable &&
                (sourceLabels[p.key] ?? p.category) === "review",
            ) ? (
              <aside className="alert" role="status">
                {lang === "en"
                  ? "Some possible obligations still need source review. This plan is not a completeness certificate."
                  : "कुछ संभावित शर्तों की स्रोत से समीक्षा बाकी है। यह योजना पूर्णता का प्रमाण नहीं है।"}
                <button
                  className="text-button"
                  onClick={() => {
                    setTab("overview");
                    setTimeout(() => {
                      const el =
                        document.querySelector<HTMLDetailsElement>(
                          ".source-review",
                        );
                      if (el) {
                        el.open = true;
                        el.scrollIntoView({ block: "start" });
                      }
                    }, 0);
                  }}
                >
                  Review source clauses
                </button>
              </aside>
            ) : null}
            {tab === "overview" && a ? (
              <>
                <ReadingTools
                  analysis={a}
                  documents={docs}
                  lang={lang}
                  simple={simple}
                  onSimple={setSimple}
                  onSource={setSource}
                />
                <div hidden={simple}>
                  <div className="fact-grid">
                    {a.facts.slice(0, 4).map((f) => (
                      <article className="fact-card" key={f.id}>
                        <span className="eyebrow">{f.label[lang]}</span>
                        <strong>{f.value}</strong>
                        {refs(f.citations)}
                      </article>
                    ))}
                  </div>
                  <div className="workspace-columns">
                    <div>
                      <section className="panel">
                        <div className="section-heading">
                          <div>
                            <span className="eyebrow">THE IMPORTANT PART</span>
                            <h2>
                              {lang === "en"
                                ? "What this means for you"
                                : "आपके लिए इसका मतलब"}
                            </h2>
                          </div>
                          <BookOpen className="teal" size={22} />
                        </div>
                        {a.summary.map((s, i) => (
                          <div className="summary-item" key={i}>
                            <p>{s.text[lang]}</p>
                            {refs(s.citations)}
                          </div>
                        ))}
                        <button
                          className="text-button"
                          onClick={() => setTab("requirements")}
                        >
                          Explore every requirement
                          <ArrowRight size={15} />
                        </button>
                      </section>
                      <section className="panel">
                        <div className="section-heading">
                          <h2>
                            {lang === "en" ? "Your next steps" : "आपके अगले कदम"}
                          </h2>
                          <button
                            className="text-button"
                            onClick={() => setTab("checklist")}
                          >
                            View checklist
                            <ArrowUpRight size={14} />
                          </button>
                        </div>
                        {a.requirements.slice(0, 3).map((r, i) => (
                          <button
                            className="action-preview"
                            key={r.id}
                            onClick={() => setTab("checklist")}
                          >
                            <span
                              className={`action-number ${state.statuses[r.id] === "done" ? "done" : ""}`}
                            >
                              {state.statuses[r.id] === "done" ? (
                                <Check size={16} />
                              ) : (
                                String(i + 1).padStart(2, "0")
                              )}
                            </span>
                            <span>
                              <strong>{r.title[lang]}</strong>
                              <small>
                                {r.evidence?.[lang] ?? r.action[lang]}
                              </small>
                            </span>
                            <ChevronRight size={16} />
                          </button>
                        ))}
                      </section>
                    </div>
                    <aside className="right-column">
                      <section className="progress-card">
                        <span className="eyebrow">YOUR PROGRESS</span>
                        <div className="progress-number">
                          {completed}
                          <span> / {total}</span>
                        </div>
                        <p>actions marked complete</p>
                        <div className="progress-track">
                          <span
                            style={{
                              width: `${total ? (completed / total) * 100 : 0}%`,
                            }}
                          />
                        </div>
                        <p className="small">
                          This tracks your actions. It is not a renewal
                          decision.
                        </p>
                      </section>
                      <section className="attention-card">
                        <span className="eyebrow">
                          <AlertTriangle size={15} />
                          WORTH CHECKING
                        </span>
                        {a.concerns.slice(0, 2).map((c) => (
                          <div className="concern" key={c.id}>
                            <h3>{c.title[lang]}</h3>
                            <p>{c.explanation[lang]}</p>
                            <QuotedEvidence
                              citations={c.citations}
                              documents={docs}
                              lang={lang}
                              onOpen={setSource}
                            />
                          </div>
                        ))}
                        <button
                          className="text-button"
                          onClick={() => setTab("requirements")}
                        >
                          See all concerns
                          <ArrowRight size={14} />
                        </button>
                      </section>
                      {a.missing.length ? (
                        <section className="panel compact">
                          <h3>Still unclear?</h3>
                          <p className="small muted">{a.missing[0][lang]}</p>
                          <button
                            className="text-button"
                            onClick={() => setTab("questions")}
                          >
                            Ask about the document
                            <ArrowRight size={14} />
                          </button>
                        </section>
                      ) : null}
                    </aside>
                  </div>
                </div>
                <SourceReview
                  classifications={sourceLabels}
                  onClassify={(key, value) =>
                    setSourceLabels((current) => ({ ...current, [key]: value }))
                  }
                  analysis={a}
                  documents={docs}
                  lang={lang}
                  onSource={setSource}
                />
              </>
            ) : null}
            {tab === "requirements" && a ? (
              <>
                <p className="muted">
                  Conditions stay separate from your completion status. Check
                  source wording before acting.
                </p>
                <div className="requirement-list">
                  {a.requirements.map((r, i) => (
                    <article className="panel requirement-card" key={r.id}>
                      <div className="section-heading">
                        <span className="eyebrow">
                          REQUIREMENT {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`pill ${r.needsClarification ? "amber" : "neutral"}`}
                        >
                          {r.needsClarification
                            ? "Needs clarification"
                            : r.obligation}
                        </span>
                      </div>
                      <h2>{r.title[lang]}</h2>
                      <p>{r.explanation[lang]}</p>
                      {r.condition ? (
                        <div className="condition-box">
                          <strong>Condition / exception</strong>
                          <p>{r.condition[lang]}</p>
                          <ConditionLogic
                            requirement={r}
                            lang={lang}
                            documents={docs}
                            onOpen={setSource}
                          />
                        </div>
                      ) : null}
                      <div className="requirement-details">
                        {[
                          ["Next action", r.action[lang]],
                          ["Required evidence", r.evidence?.[lang]],
                          ["Deadline", r.deadlineText],
                          ["Stated consequence", r.consequence?.[lang]],
                        ].map(([label, value]) => (
                          <div key={label}>
                            <span>{label}</span>
                            <p>
                              {value ??
                                (lang === "en"
                                  ? "Not stated"
                                  : "नहीं बताया गया")}
                            </p>
                          </div>
                        ))}
                      </div>
                      {refs(r.citations)}
                    </article>
                  ))}
                </div>
                <section className="panel">
                  <h2>Terms worth checking</h2>
                  {a.concerns.length ? (
                    a.concerns.map((c) => (
                      <div className="concern" key={c.id}>
                        <h3>
                          <AlertTriangle size={16} />
                          {c.title[lang]}
                        </h3>
                        <p>{c.explanation[lang]}</p>
                        {refs(c.citations)}
                      </div>
                    ))
                  ) : (
                    <p>
                      No concern was identified. This is not a guarantee that
                      every risk was found.
                    </p>
                  )}
                  <h3>Not answered by these documents</h3>
                  <ul>
                    {a.missing.map((m, i) => (
                      <li key={i}>{m[lang]}</li>
                    ))}
                  </ul>
                </section>
              </>
            ) : null}
            {tab === "checklist" && a ? (
              <section className="panel">
                <div className="section-heading">
                  <h2>
                    {completed} of {total} marked complete
                  </h2>
                  <ListChecks size={24} className="teal" />
                </div>
                <p className="muted">
                  You control these statuses. Marking an action complete does
                  not verify your evidence or approve renewal.
                </p>
                {a.requirements.map((r) => (
                  <article
                    className={`checklist-item ${state.statuses[r.id] === "done" ? "checked" : ""}`}
                    key={r.id}
                  >
                    <label className="task-check">
                      <input
                        type="checkbox"
                        checked={state.statuses[r.id] === "done"}
                        onChange={(e) =>
                          patch({
                            statuses: {
                              ...state.statuses,
                              [r.id]: e.target.checked ? "done" : "todo",
                            },
                          })
                        }
                      />
                      <span className="visually-hidden">
                        Mark complete: {r.title[lang]}
                      </span>
                    </label>
                    <div>
                      <h3>{r.title[lang]}</h3>
                      <p>{r.action[lang]}</p>
                      <ConditionLogic
                        requirement={r}
                        lang={lang}
                        documents={docs}
                        onOpen={setSource}
                      />
                      {r.evidence ? (
                        <p className="small muted">
                          Evidence: {r.evidence[lang]}
                        </p>
                      ) : null}
                      {refs(r.citations)}
                    </div>
                    <label className="task-status">
                      <span className="visually-hidden">
                        Status for {r.title[lang]}
                      </span>
                      <select
                        value={state.statuses[r.id] ?? "todo"}
                        onChange={(e) =>
                          patch({
                            statuses: {
                              ...state.statuses,
                              [r.id]: e.target.value as TaskStatus,
                            },
                          })
                        }
                      >
                        <option value="todo">Not started</option>
                        <option value="doing">In progress</option>
                        <option value="done">Marked complete</option>
                      </select>
                    </label>
                  </article>
                ))}
              </section>
            ) : null}
            {tab === "questions" && a ? (
              <section className="panel questions-panel">
                <span className="eyebrow">
                  <MessageCircle size={15} />
                  YOUR DOCUMENTS, EXPLAINED
                </span>
                <h2>What would you like to clarify?</h2>
                <p className="muted">
                  Answers use only supplied documents. Missing or conflicting
                  information stays uncertain.
                </p>
                <label className="remember-control">
                  <input
                    type="checkbox"
                    checked={verifyAnswer}
                    onChange={(e) => setVerifyAnswer(e.target.checked)}
                    disabled={!!busy}
                  />
                  Extra source check for complex questions (one additional
                  free-quota model call). A model review is not a guarantee.
                </label>
                <div className="suggested-questions">
                  {[
                    "Which documents do I need?",
                    "Can I submit after the deadline?",
                    "When will the scholarship be paid?",
                  ].map((q) => (
                    <button
                      key={q}
                      disabled={!!busy}
                      onClick={() => void ask(q)}
                    >
                      {q}
                      <ArrowUpRight size={14} />
                    </button>
                  ))}
                </div>
                {answers.map((item, i) => (
                  <article key={i} className="answer-item">
                    <div className="user-question">{item.question}</div>
                    <span
                      className={`pill ${item.answer.status === "answered" ? "neutral" : "amber"}`}
                    >
                      {item.answer.status === "answered"
                        ? "From your documents"
                        : item.answer.status === "not-stated"
                          ? "Not stated in your documents"
                          : "Needs clarification"}
                    </span>
                    <p>{item.answer.text[lang]}</p>
                    {item.answer.conditions ? (
                      <div className="answer-conditions">
                        <p>
                          <strong>
                            {lang === "en"
                              ? "Conditions / exceptions:"
                              : "शर्तें / अपवाद:"}
                          </strong>{" "}
                          {item.answer.conditions[lang]}
                        </p>
                        {item.answer.conditionCitations?.length
                          ? refs(item.answer.conditionCitations)
                          : null}
                      </div>
                    ) : null}
                    {item.answer.unknowns?.length ? (
                      <ul>
                        {item.answer.unknowns.map((u, j) => (
                          <li key={j}>{u[lang]}</li>
                        ))}
                      </ul>
                    ) : null}
                    {item.answer.claims?.length ? (
                      <details>
                        <summary>Check individual claims</summary>
                        {item.answer.claims.map((c, j) => (
                          <div key={j}>
                            <p>{c.text[lang]}</p>
                            <QuotedEvidence
                              citations={c.citations}
                              documents={docs}
                              lang={lang}
                              onOpen={setSource}
                            />
                          </div>
                        ))}
                      </details>
                    ) : null}
                    {item.answer.verification &&
                    item.answer.verification !== "not-requested" ? (
                      <span className="pill amber">
                        {item.answer.verification === "reviewed"
                          ? "Extra model source review completed · still check the source"
                          : "Extra source check needs review"}
                      </span>
                    ) : null}
                    <QuotedEvidence
                      citations={item.answer.citations}
                      documents={docs}
                      lang={lang}
                      onOpen={setSource}
                    />
                  </article>
                ))}
                <form
                  className="question-form"
                  onSubmit={(e) => {
                    e.preventDefault();
                    void ask(question);
                  }}
                >
                  <label className="visually-hidden" htmlFor="question">
                    Ask a question about your documents
                  </label>
                  <textarea
                    id="question"
                    value={question}
                    maxLength={1500}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder={
                      lang === "en"
                        ? "Ask about a condition, deadline or exception…"
                        : "शर्त, अंतिम तिथि या अपवाद के बारे में पूछें…"
                    }
                    rows={2}
                  />
                  <button
                    className="button primary"
                    type="submit"
                    disabled={!!busy || !question.trim() || retrySeconds > 0}
                  >
                    Ask
                    <ArrowRight size={16} />
                  </button>
                </form>
                {health === false ? (
                  <p className="small muted">
                    Live questions need the AI connection. Prewritten answers
                    will never be substituted.
                  </p>
                ) : null}
              </section>
            ) : null}
            {a ? (
              <div hidden={tab !== "compare"}>
                <Suspense fallback={<p role="status">Loading comparison…</p>}>
                  <ComparisonPanel
                    key={docs.map((d) => d.id).join("|")}
                    original={docs}
                    analysis={a}
                    statuses={state.statuses}
                    originalPreviews={previews}
                    lang={lang}
                    example={state.mode === "example"}
                    onError={setError}
                    onRebuild={(updates, files) => {
                      try {
                        const documents = [...docs, ...updates];
                        checkDocuments(documents);
                        invalidateWork();
                        setPreviousChecklist({
                          analysis: structuredClone(a),
                          statuses: { ...state.statuses },
                        });
                        setPreviews((current) => [...current, ...files]);
                        patch({
                          documents,
                          analysis: null,
                          statuses: {},
                          mode: null,
                          model: "",
                        });
                        setAnswers([]);
                        cache.current.clear();
                        setConsent(false);
                        setTab("documents");
                        setError("");
                        setNotice(
                          "Original and revised documents are ready for review. Confirm the text, then build a new plan. Current completion was reset; the earlier checklist is retained as session history.",
                        );
                        return true;
                      } catch (e) {
                        setError(
                          e instanceof Error
                            ? e.message
                            : "Could not prepare the revised plan.",
                        );
                        return false;
                      }
                    }}
                  />
                </Suspense>
              </div>
            ) : null}
            {previousChecklist ? (
              <ChecklistHistory snapshot={previousChecklist} lang={lang} />
            ) : null}
            {tab === "checklist" && a ? (
              <ExportPanel
                analysis={a}
                documents={docs}
                lang={lang}
                statuses={state.statuses}
                sourceLabels={sourceLabels}
                onError={setError}
                onNotice={setNotice}
              />
            ) : null}
            {!a && tab !== "documents" ? (
              <section className="panel">
                <h2>Start with the source.</h2>
                <p>Review the document text before building a plan.</p>
                <button
                  className="button primary"
                  onClick={() => setTab("documents")}
                >
                  Review documents
                  <ArrowRight size={16} />
                </button>
              </section>
            ) : null}
            <div className="mobile-controls">
              <button
                className="text-button"
                disabled={!!busy}
                onClick={() => uploadRef.current?.click()}
              >
                <Upload size={15} />
                Replace documents
              </button>
              <button className="clear-button" onClick={() => void clear()}>
                <Trash2 size={15} />
                Clear workspace
              </button>
            </div>
            <footer className="workspace-footer">
              <ShieldCheck size={16} />
              <p>
                Document explanation, not legal, financial or medical advice.
                Your scholarship office confirms requirements and renewal
                decisions. Ask the relevant professional when needed.
              </p>
            </footer>
          </main>
        </div>
      )}
      {!docs.length ? (
        <footer className="start-footer">
          <span>Built for clarity. Grounded in your documents.</span>
          <span>Document explanation, not professional advice.</span>
        </footer>
      ) : null}
      {source ? (
        <SourceDrawer
          citation={source}
          documents={docs}
          previews={previews}
          onClose={() => setSource(null)}
        />
      ) : null}
      {a ? (
        <PrintPlan
          analysis={a}
          documents={docs}
          lang={lang}
          statuses={state.statuses}
          mode={state.mode}
        />
      ) : null}
    </>
  );
}
