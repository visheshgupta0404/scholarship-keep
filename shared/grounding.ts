import type {
  Analysis,
  Answer,
  Citation,
  Comparison,
  SourceDocument,
} from "./schema";
import { reviewPassages } from "./source-review";
import { LIMITS } from "./limits";
import { addExplicitRiskWarnings } from "./risk-review";
import { checkMeaning, checkLogicItem } from "./semantic";
import { checkNumbers } from "./evidence";

export function normalise(text: string) {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}
export function checkDocuments(documents: SourceDocument[]) {
  if (!documents.length || documents.length > LIMITS.documents)
    throw new Error("Use one to three documents.");
  const pages = documents.flatMap((d) => d.pages);
  if (
    documents.some((d) => !normalise(d.id) || !normalise(d.name)) ||
    new Set(documents.map((d) => d.id)).size !== documents.length
  )
    throw new Error(
      "Document identifiers and names must be nonempty and identifiers must be unique.",
    );
  if (pages.some((p) => !normalise(p.id)))
    throw new Error("Page identifiers must be nonempty.");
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
    if (
      !text ||
      normalise(ref.quote).length < 8 ||
      !normalise(text).includes(normalise(ref.quote))
    )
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
  if (
    !a.requirements.length &&
    reviewPassages(a, documents).some((p) => p.actionable)
  )
    throw new Error(
      "Source obligations need actions or an explicit review; an empty plan was rejected.",
    );
  const ids = a.requirements.map((r) => r.id);
  if (new Set(ids).size !== ids.length)
    throw new Error("The AI returned duplicate requirements. Please retry.");
  for (const [label, items] of [
    ["facts", a.facts],
    ["concerns", a.concerns],
  ] as const)
    if (new Set(items.map((item) => item.id)).size !== items.length)
      throw new Error(`The AI returned duplicate ${label}. Please retry.`);
  for (const item of [
    ...a.summary,
    ...a.facts,
    ...a.requirements,
    ...a.concerns,
  ])
    checkCitations(item.citations, documents);
  const numberedClaims = [
    ...a.facts.map((f, i) => ({
      text: f.value,
      citations: f.citations,
      location: `facts.${i}.value`,
    })),
    ...a.summary.map((s, i) => ({
      location: `summary.${i}.text`,
      text: `${s.text.en} ${s.text.hi}`,
      citations: s.citations,
    })),
    ...a.requirements.map((r, i) => ({
      location: `requirements.${i}`,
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
    ...a.concerns.map((c, i) => ({
      location: `concerns.${i}`,
      text: `${c.title.en} ${c.title.hi} ${c.explanation.en} ${c.explanation.hi}`,
      citations: c.citations,
    })),
  ];
  for (const claim of numberedClaims) {
    try {
      checkNumbers(claim.text, claim.citations);
      checkMeaning(claim.text, claim.citations);
    } catch (error) {
      throw new Error(
        `${error instanceof Error ? error.message : "Unsupported claim."} Field: ${claim.location}`,
      );
    }
  }
  for (const r of a.requirements) {
    for (const group of r.logic ?? []) {
      checkCitations(group.citations, documents);
      for (const item of group.items) {
        const refs = item.citations ?? group.citations;
        checkCitations(refs, documents);
        checkNumbers(`${item.en} ${item.hi}`, refs);
        checkLogicItem(item, refs);
      }
      const candidates = [
        ...group.citations,
        ...r.citations,
        ...group.items.flatMap((item) => item.citations ?? []),
      ];
      if (group.operator === "all" || group.operator === "any") {
        const marker =
          group.operator === "all"
            ? /\bAND\b|\bboth\b|और|दोनों/i
            : /\bOR\b|\beither\b|या/i;
        const relationship = candidates.find(
          (c) =>
            marker.test(c.quote) &&
            group.items.every((item) => {
              try {
                checkLogicItem(item, [c]);
                checkNumbers(`${item.en} ${item.hi}`, [c]);
                return true;
              } catch {
                return false;
              }
            }),
        );
        if (group.items.length < 2 || !relationship)
          throw new Error(
            group.operator === "all"
              ? "AND conditions need explicit evidence and both items."
              : "OR alternatives need explicit evidence and both items.",
          );
        if (
          group.citations.length < 8 &&
          !group.citations.some(
            (c) =>
              c.passageId === relationship.passageId &&
              c.quote === relationship.quote,
          )
        )
          group.citations.push(relationship);
      }
      const source = group.citations.map((c) => c.quote).join(" ");
      if (
        group.approval === "not-automatic" &&
        !/not automatic|not automatically|स्वचालित नहीं|अपने आप नहीं/i.test(source)
      )
        throw new Error("Nonautomatic approval needs its own source evidence.");
    }
    const relative = r.citations
      .map((c) => c.quote)
      .join(" ")
      .match(
        /within\s+\d+\s+(?:(?:calendar|working|business)\s+)?days?\s+(?:of|after|from)\s+[^.!?;]{1,80}/i,
      );
    if (
      relative &&
      /repay|reimburse|refund|respond|appeal/i.test(
        `${r.title.en} ${r.action.en}`,
      )
    ) {
      r.deadlineISO = null;
      r.deadlineText = relative[0].trim();
      r.needsClarification = true;
    }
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
  checkCitations(answer.documentInstructions ?? [], docs);
  checkDocuments(docs);
  if (answer.status !== "not-stated" && !answer.citations.length)
    throw new Error("An answer without source evidence was rejected.");
  checkCitations(answer.citations, docs);
  const checkClaim = (
    text: string,
    refs: Citation[],
    location: string,
    meaning = true,
  ) => {
    try {
      checkNumbers(text, refs);
      if (meaning) checkMeaning(text, refs);
    } catch (error) {
      throw new Error(
        `${error instanceof Error ? error.message : "Unsupported claim."} Field: ${location}`,
      );
    }
  };
  checkClaim(
    `${answer.text.en} ${answer.text.hi}`,
    answer.citations,
    "answer.text",
    answer.status === "answered",
  );
  if (answer.conditions) {
    const evidence = answer.conditionCitations ?? answer.citations;
    checkCitations(evidence, docs);
    checkClaim(
      `${answer.conditions.en} ${answer.conditions.hi}`,
      evidence,
      "answer.conditions",
    );
    if (!evidence.length)
      throw new Error("Conditions require their own source evidence.");
  }
  for (const [i, item] of (answer.unknowns ?? []).entries())
    checkClaim(
      `${item.en} ${item.hi}`,
      answer.citations,
      `answer.unknowns.${i}`,
      false,
    );
  for (const [i, claim] of (answer.claims ?? []).entries()) {
    checkCitations(claim.citations, docs);
    checkClaim(
      `${claim.text.en} ${claim.text.hi}`,
      claim.citations,
      `answer.claims.${i}`,
    );
  }
  return answer;
}
export function checkVersionSources(
  before: SourceDocument[],
  after: SourceDocument[],
) {
  checkDocuments(before);
  checkDocuments(after);
  const docs = [...before, ...after],
    pages = docs.flatMap((d) => d.pages);
  if (
    new Set(docs.map((d) => d.id)).size !== docs.length ||
    new Set(pages.map((p) => p.id)).size !== pages.length
  )
    throw new Error(
      "Version identifiers must be distinct so evidence cannot point to the wrong source.",
    );
}
export function validateComparison(
  value: Comparison,
  before: SourceDocument[],
  after: SourceDocument[],
) {
  checkVersionSources(before, after);
  const pages = [...before, ...after].flatMap((d) => d.pages);
  if (new Set(value.changes.map((c) => c.id)).size !== value.changes.length)
    throw new Error("Duplicate change identifiers were rejected.");
  checkNumbers(
    `${value.explanation.en} ${value.explanation.hi}`,
    pages.map((p) => ({ passageId: p.id, quote: p.text })),
  );
  for (const c of value.changes) {
    checkCitations(c.before, before);
    checkCitations(c.after, after);
    checkNumbers(
      `${c.title.en} ${c.title.hi} ${c.explanation.en} ${c.explanation.hi}`,
      [...c.before, ...c.after],
    );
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
