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
      block.split(/;\s*|,\s+but\s+|(?<=[.!?।])\s+(?=[A-Z0-9\u0900-\u097f])/i),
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
export function reviewPassages(
  analysis: Analysis,
  documents: SourceDocument[],
) {
  const actions = analysis.requirements
    .filter((r) => r.origin !== "source-review")
    .flatMap((r) => [
      ...r.citations,
      ...(r.logic ?? []).flatMap((g) => g.citations),
    ]);
  const warnings = analysis.concerns.flatMap((c) => c.citations);
  const background = [...analysis.summary, ...analysis.facts].flatMap(
    (c) => c.citations,
  );
  return documents.flatMap((d) =>
    d.pages.flatMap((p) =>
      sourceClauses(p.text).map((text, i) => {
        const action = intersects(text, p.id, actions, true),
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
                intersects(text, p.id, r.citations, true),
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
  // Do not demand obsolete instructions from a superseded policy.
  if (documents.some((d) => d.role === "update")) return [];
  return reviewPassages(analysis, documents).filter(
    (p) =>
      p.actionable &&
      !p.action &&
      /\bmust\b|\brequires?\b|\b(?:is|are|be)\s+required\b|\bsubmit\b|\battach\b|\bdeclare\b|\brecommend(?:ed)?\b|अनिवार्य|ज़रूरी|जमा/i.test(
        p.text,
      ),
  );
}
