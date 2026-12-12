import type { SourceDocument } from "./schema";
const n = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim();
export function splitExactCitations(
  value: unknown,
  documents: SourceDocument[],
): unknown {
  const pages = new Map(
    documents.flatMap((d) => d.pages.map((p) => [p.id, n(p.text)] as const)),
  );
  function visit(v: unknown): unknown {
    if (Array.isArray(v)) {
      const result = v.flatMap((item) => {
        if (
          item &&
          typeof item === "object" &&
          "passageId" in item &&
          "quote" in item &&
          typeof item.passageId === "string" &&
          typeof item.quote === "string"
        ) {
          const source = pages.get(item.passageId);
          if (source && !source.includes(n(item.quote))) {
            const parts: string[] = item.quote
              .split(/(?<=[.!?।])\s+(?=[A-Z\u0900-\u097f])/)
              .map(n);
            if (
              parts.length > 1 &&
              parts.every((q) => q.length >= 8 && source.includes(q))
            )
              return parts.map((quote) => ({ ...item, quote }));
          }
        }
        return [visit(item)];
      });
      return result;
    }
    if (v && typeof v === "object")
      return Object.fromEntries(
        Object.entries(v).map(([key, item]) => [key, visit(item)]),
      );
    return v;
  }
  return visit(value);
}
