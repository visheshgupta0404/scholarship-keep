import { inspectScopes } from "./scope";
import type { Analysis, SourceDocument, Citation } from "./schema";
const normalise = (s: string) =>
  s.normalize("NFKC").replace(/\s+/g, " ").trim();
const stable = (s: string) => {
  let n = 2166136261;
  for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0).toString(36);
};
export function isActionableClause(text: string) {
  // Explicit absence of an obligation is information, not a missing task.
  if (
    /\bno\b[^.!?;]{0,70}\b(?:required|necessary|mandatory|payable)\b|\bnot (?:required|necessary|mandatory)\b|\bno (?:action )?deadlines?\b|(?:अनिवार्य|ज़रूरी|आवश्यक) नहीं/i.test(
      text,
    ) &&
    !/\brecommend(?:ed)?\b/i.test(text)
  )
    return false;
  return /\bmust\b|\brequir|\bsubmit\b|\battach\b|\bdeclare\b|\bdeadline\b|\brecommend(?:ed)?\b|अनिवार्य|ज़रूरी|जमा|अंतिम तिथि/i.test(
    text,
  );
}
export function sourceClauses(text: string) {
  const blocks: string[] = [];
  let body = "";
  const flush = () => {
    if (body.trim()) blocks.push(body.trim());
    body = "";
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    const heading =
      /^\d+[.)]\s+[\p{L}][\p{L}\s/-]{1,70}$/u.test(line) ||
      /^(?:academic (?:year|cycle)|issued|renewal policy\s*\||renewal instructions\s*\|)/i.test(
        line,
      ) ||
      (/^[A-Z0-9 \-/|]+$/.test(line) && !isActionableClause(line));
    if (!line || heading) {
      flush();
      if (line) blocks.push(line);
    } else {
      body += (body ? " " : "") + line;
      if (/[.!?।]$/.test(line)) flush();
    }
  }
  flush();
  return blocks
    .flatMap((block) =>
      /^\d+[.)]\s+[\p{L}][\p{L}\s/-]{1,70}$/u.test(block)
        ? [block]
        : block.split(
            /;\s*|,\s+but\s+|(?<=[.!?।])\s+(?=[A-Z0-9\u0900-\u097f])/i,
          ),
    )
    .filter((t) => normalise(t).length >= 12);
}
export type ReviewCategory = "action" | "warning" | "background" | "review";
const intersects = (
  text: string,
  pageId: string,
  refs: Citation[],
  whole = false,
) =>
  refs.some(
    (c) =>
      c.passageId === pageId &&
      ((!whole && normalise(text).includes(normalise(c.quote))) ||
        normalise(c.quote).includes(normalise(text))),
  );
// A quotation is evidence, not proof that every instruction became an action.
// These conservative named-object guards catch common omissions; unknown clauses
// still require full quotation linkage rather than fuzzy global similarity.
const proofNames = [
  /renewal form/i,
  /application form/i,
  /medical certificate/i,
  /attendance certificate/i,
  /transcript/i,
  /written (?:office )?approval/i,
  /progress report/i,
];
const canonical = (s: string) =>
  normalise(s)
    .toLowerCase()
    .replace(/written (?:office )?approval/g, "written approval");
function represents(text: string, r: Analysis["requirements"][number]) {
  const action = canonical(r.action.en);
  const interpreted = canonical([r.action.en, r.evidence?.en ?? ""].join(" "));
  return proofNames.every(
    (name) =>
      !name.test(text) ||
      name.test(
        /(?:renewal|application) form/i.test(name.source)
          ? action
          : interpreted,
      ),
  );
}
function equivalentProof(
  text: string,
  pageIds: Set<string>,
  r: Analysis["requirements"][number],
) {
  // Only recognize a narrow proof restatement under the same document and
  // conditional scope. New numbers, deadlines or qualifiers remain unresolved.
  if (
    !/^(?:A |The )?medical exception request also requires /i.test(text) ||
    /\d/.test(text)
  )
    return false;
  if (r.obligation !== "conditional" || !r.condition || !represents(text, r))
    return false;
  const source = canonical(
    r.citations
      .filter((c) => pageIds.has(c.passageId))
      .map((c) => c.quote)
      .join(" "),
  );
  const tail = canonical(text)
    .replace(/^(?:a |the )?medical exception request also requires /, "")
    .replace(/[.।]$/, "");
  return (
    /^(?:the )?medical certificate and written approval$/.test(tail) &&
    /medical exception/i.test(source) &&
    /medical certificate/.test(source) &&
    /written approval/.test(source)
  );
}
function supersededClauses(documents: SourceDocument[]) {
  const replaced = new Set<string>();
  if (inspectScopes(documents).status === "same") {
    for (const d of documents.filter((d) => d.role === "update")) {
      for (const m of d.pages
        .map((p) => p.text)
        .join(" ")
        .matchAll(/explicitly replaces only section (\d+)/gi))
        replaced.add(m[1]);
    }
  }
  const obsolete = new Set<string>();
  for (const d of documents.filter((d) => d.role !== "update")) {
    let section = "";
    for (const page of d.pages)
      for (const text of sourceClauses(page.text)) {
        const heading = text.match(/^(\d+)[.)]\s+[\p{L}][\p{L}\s/-]{1,70}$/u);
        if (heading) section = heading[1];
        if (replaced.has(section)) obsolete.add(page.id + ":" + text);
      }
  }
  return obsolete;
}
export function documentInstructions(
  question: string,
  documents: SourceDocument[],
): Citation[] {
  if (
    !/(?:which|what|list|all).{0,50}(?:documents|forms|proofs|paperwork)|(?:कौन|किन|सभी).{0,40}(?:दस्तावेज|प्रमाण|फॉर्म)/i.test(
      question,
    )
  )
    return [];
  const obsolete = supersededClauses(documents);
  return documents
    .flatMap((d) =>
      d.pages.flatMap((p) =>
        sourceClauses(p.text)
          .filter(
            (text) =>
              isActionableClause(text) &&
              /\b(?:form|transcript|certificate|approval|statement|passport|report)\b|प्रमाणपत्र|फॉर्म|अंकतालिका/i.test(
                text,
              ),
          )
          .map((quote) => ({ passageId: p.id, quote })),
      ),
    )
    .filter(
      (c) =>
        c.quote.length <= 1800 && !obsolete.has(c.passageId + ":" + c.quote),
    )
    .slice(0, 30);
}
export function reviewPassages(
  analysis: Analysis,
  documents: SourceDocument[],
) {
  const warnings = analysis.concerns.flatMap((c) => c.citations);
  const background = [...analysis.summary, ...analysis.facts].flatMap(
    (c) => c.citations,
  );
  return documents.flatMap((d) =>
    d.pages.flatMap((p) =>
      sourceClauses(p.text).map((text, i) => {
        const sameDocument = new Set(d.pages.map((page) => page.id));
        const action = analysis.requirements.some(
            (r) =>
              r.origin !== "source-review" &&
              ((intersects(
                text,
                p.id,
                [
                  ...r.citations,
                  ...(r.logic ?? []).flatMap((g) => g.citations),
                ],
                true,
              ) &&
                represents(text, r)) ||
                equivalentProof(text, sameDocument, r)),
          ),
          warning = intersects(text, p.id, warnings);
        const actionable = isActionableClause(text);
        const category: ReviewCategory = action
          ? "action"
          : actionable
            ? "review"
            : warning
              ? "warning"
              : !actionable && intersects(text, p.id, background)
                ? "background"
                : "review";
        return {
          key: `${p.id}-${stable(normalise(text))}-${i}`,
          actionable,
          reason: action
            ? "Full clause quotation linked to an action; interpretation still needs checking."
            : actionable
              ? "Possible obligation without a full-clause action quotation."
              : "Source classification suggestion; not a completeness guarantee.",
          linkedOutputIds: analysis.requirements
            .filter(
              (r) =>
                r.origin !== "source-review" &&
                ((intersects(text, p.id, r.citations, true) &&
                  represents(text, r)) ||
                  equivalentProof(text, sameDocument, r)),
            )
            .map((r) => r.id),
          name: d.name,
          page: p.page,
          text,
          category,
          warning,
          action,
          citation: { passageId: p.id, quote: text },
        };
      }),
    ),
  );
}

export function missingActionClauses(
  analysis: Analysis,
  documents: SourceDocument[],
) {
  const obsolete = supersededClauses(documents);
  return reviewPassages(analysis, documents).filter(
    (p) =>
      p.actionable &&
      !obsolete.has(p.citation.passageId + ":" + p.text) &&
      !p.action &&
      /\bmust\b|\brequires?\b|\b(?:is|are|be)\s+required\b|\bsubmit\b|\battach\b|\bdeclare\b|\brecommend(?:ed)?\b|अनिवार्य|ज़रूरी|जमा/i.test(
        p.text,
      ),
  );
}

export function incompleteDocumentAnswer(
  text: string,
  question: string,
  docs: SourceDocument[],
) {
  const clauses = documentInstructions(question, docs);
  return proofNames.some(
    (name) =>
      clauses.some((c) => name.test(c.quote)) && !name.test(canonical(text)),
  );
}
