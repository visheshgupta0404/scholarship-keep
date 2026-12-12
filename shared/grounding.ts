import type {
  Analysis,
  Answer,
  Citation,
  Comparison,
  SourceDocument,
} from "./schema";
import { LIMITS } from "./schema";
import { addExplicitRiskWarnings } from "./risk-review";

export function normalise(text: string) {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}
export function checkDocuments(documents: SourceDocument[]) {
  if (!documents.length || documents.length > LIMITS.documents)
    throw new Error("Use one to three documents.");
  const pages = documents.flatMap((d) => d.pages);
  if (pages.length > LIMITS.pages)
    throw new Error(
      "Maximum 20 pages across all documents. No pages were discarded.",
    );
  if (pages.filter((p) => p.method === "ocr").length > LIMITS.ocrPages)
    throw new Error("Maximum six scanned/photo pages.");
  if (pages.reduce((n, p) => n + p.text.length, 0) > LIMITS.characters)
    throw new Error(
      "Maximum 40,000 extracted characters. Choose fewer documents.",
    );
  if (pages.some((p) => normalise(p.text).length < 30))
    throw new Error(
      "A page has too little readable text. Review or replace it before analysis.",
    );
  if (new Set(pages.map((p) => p.id)).size !== pages.length)
    throw new Error("Duplicate page identifiers. Please reload the documents.");
}
export function checkCitations(refs: Citation[], documents: SourceDocument[]) {
  const pages = new Map(
    documents.flatMap((d) => d.pages.map((p) => [p.id, p.text] as const)),
  );
  for (const ref of refs) {
    const text = pages.get(ref.passageId);
    if (!text || !normalise(text).includes(normalise(ref.quote)))
      throw new Error(
        "An AI citation could not be matched to the source. Please retry; no unsupported result was accepted.",
      );
  }
}
export function parseExplicitDate(value: string): string | null {
  // A range or multiple alternatives must never become a guessed calendar date.
  const dates = value.match(
    /\b20\d{2}-\d{2}-\d{2}\b|\b\d{1,2}\s+(?:january|february|march|april|may|june|july|august|september|october|november|december)\s+20\d{2}\b/gi,
  );
  if (dates?.length !== 1) return null;
  const months = [
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
  ];
  const iso = value.match(/\b(20\d{2})-(\d{2})-(\d{2})\b/);
  const named = value
    .toLowerCase()
    .match(
      /\b(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(20\d{2})\b/,
    );
  if (!iso && !named) return null;
  const year = Number(iso?.[1] ?? named?.[3]);
  const month = iso ? Number(iso[2]) : months.indexOf(named![2]) + 1;
  const day = Number(iso?.[3] ?? named?.[1]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    return null;
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}
export function validateAnalysis(a: Analysis, documents: SourceDocument[]) {
  checkDocuments(documents);
  const ids = a.requirements.map((r) => r.id);
  if (new Set(ids).size !== ids.length)
    throw new Error("The AI returned duplicate requirements. Please retry.");
  for (const item of [
    ...a.summary,
    ...a.facts,
    ...a.requirements,
    ...a.concerns,
  ])
    checkCitations(item.citations, documents);
  const numberedClaims = [
    ...a.facts.map((f) => ({ text: f.value, citations: f.citations })),
    ...a.summary.map((s) => ({
      text: `${s.text.en} ${s.text.hi}`,
      citations: s.citations,
    })),
    ...a.requirements.map((r) => ({
      text: [
        r.title,
        r.explanation,
        r.action,
        r.evidence,
        r.condition,
        r.consequence,
      ]
        .filter(Boolean)
        .map((v) => `${v!.en} ${v!.hi}`)
        .join(" "),
      citations: r.citations,
    })),
    ...a.concerns.map((c) => ({
      text: `${c.title.en} ${c.title.hi} ${c.explanation.en} ${c.explanation.hi}`,
      citations: c.citations,
    })),
  ];
  for (const claim of numberedClaims) {
    const digits = claim.text.match(/\d+(?:[,.]\d+)*/g) ?? [];
    const sourceNumbers = new Set(
      claim.citations
        .flatMap((c) => c.quote.match(/\d+(?:[,.]\d+)*/g) ?? [])
        .map((n) => n.replace(/,/g, "")),
    );
    if (digits.some((n) => !sourceNumbers.has(n.replace(/,/g, ""))))
      throw new Error(
        "A numerical claim was not supported by its quoted evidence. Please retry.",
      );
  }
  for (const r of a.requirements) {
    if (r.deadlineISO) {
      if (
        !r.deadlineText ||
        !r.citations.some((c) =>
          normalise(c.quote).includes(normalise(r.deadlineText!)),
        ) ||
        parseExplicitDate(r.deadlineText) !== r.deadlineISO
      ) {
        r.deadlineISO = null;
        r.needsClarification = true;
      }
    }
    if (
      r.deadlineText &&
      !r.citations.some((c) =>
        normalise(c.quote).includes(normalise(r.deadlineText!)),
      )
    ) {
      r.deadlineText = null;
      r.needsClarification = true;
    }
  }
  return addExplicitRiskWarnings(a, documents);
}
export function validateAnswer(answer: Answer, docs: SourceDocument[]) {
  if (answer.status !== "not-stated" && !answer.citations.length)
    throw new Error("An answer without source evidence was rejected.");
  checkCitations(answer.citations, docs);
  return answer;
}
export function validateComparison(
  value: Comparison,
  before: SourceDocument[],
  after: SourceDocument[],
) {
  for (const c of value.changes) {
    checkCitations(c.before, before);
    checkCitations(c.after, after);
    if (
      (c.type === "changed" ||
        c.type === "conflicting" ||
        c.type === "unchanged") &&
      (!c.before.length || !c.after.length)
    )
      throw new Error("A comparison needs evidence from both versions.");
    if (
      (c.type === "added" && !c.after.length) ||
      (c.type === "removed" && !c.before.length)
    )
      throw new Error("A change is missing source evidence.");
    if (c.type === "conflicting" || value.applicability !== "same-scope")
      c.requiresClarification = true;
  }
  return value;
}
