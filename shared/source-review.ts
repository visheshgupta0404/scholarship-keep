import type { Analysis, SourceDocument, Citation } from "./schema";
const normalise = (s: string) =>
  s.normalize("NFKC").replace(/\s+/g, " ").trim();
const stable = (s: string) => {
  let n = 2166136261;
  for (const c of s) n = Math.imul(n ^ c.charCodeAt(0), 16777619);
  return (n >>> 0).toString(36);
};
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
  const actions = analysis.requirements.flatMap((r) => [
    ...r.citations,
    ...(r.logic ?? []).flatMap((g) => g.citations),
  ]);
  const warnings = analysis.concerns.flatMap((c) => c.citations);
  const background = [...analysis.summary, ...analysis.facts].flatMap(
    (c) => c.citations,
  );
  return documents.flatMap((d) =>
    d.pages.flatMap((p) =>
      p.text
        .split(/\n+|(?<=[.!?।])\s+(?=[A-Z0-9\u0900-\u097f])/)
        .filter((t) => normalise(t).length >= 12)
        .map((text, i) => {
          const action = intersects(text, p.id, actions, true),
            warning = intersects(text, p.id, warnings);
          const actionable =
            /\bmust\b|\brequir|\bsubmit\b|\battach\b|\bdeclare\b|\bdeadline\b|\brecommended\b|अनिवार्य|ज़रूरी|जमा|अंतिम तिथि/i.test(
              text,
            );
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
              .filter((r) => intersects(text, p.id, r.citations, true))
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
