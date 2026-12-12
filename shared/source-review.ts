import type { Analysis, SourceDocument, Citation } from "./schema";
import { normalise } from "./grounding";
export type ReviewCategory = "action" | "warning" | "background" | "review";
const intersects = (text: string, pageId: string, refs: Citation[]) =>
  refs.some(
    (c) =>
      c.passageId === pageId &&
      (normalise(text).includes(normalise(c.quote)) ||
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
        .split(/\n\s*\n|(?<=[.!?])\s+(?=[A-Z0-9])/)
        .filter((t) => normalise(t).length >= 30)
        .map((text, i) => {
          const action = intersects(text, p.id, actions),
            warning = intersects(text, p.id, warnings);
          const actionable =
            /\bmust\b|\brequir|\bsubmit\b|\battach\b|\bdeclare\b|\bdeadline\b|\brecommended\b|अनिवार्य|ज़रूरी|जमा|अंतिम तिथि/i.test(
              text,
            );
          const category: ReviewCategory = action
            ? "action"
            : warning
              ? "warning"
              : !actionable && intersects(text, p.id, background)
                ? "background"
                : "review";
          return {
            key: `${p.id}-${i}`,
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
