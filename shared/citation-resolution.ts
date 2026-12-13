import type { SourceDocument } from "./schema";
const n = (s: string) => s.normalize("NFKC").replace(/\s+/g, " ").trim();
export function splitExactCitations(
  value: unknown,
  documents: SourceDocument[],
): unknown {
  const pages = new Map(
    documents.flatMap((d) => d.pages.map((p) => [p.id, n(p.text)] as const)),
  );
  const typography = (s: string) =>
    s
      .toLowerCase()
      .replace(/[‘’]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[‐‑‒–—]/g, "-");
  const formattedMatch = (quote: string, preferredId: string) => {
    const matches: { passageId: string; quote: string }[] = [];
    for (const [passageId, text] of pages) {
      let folded = "";
      const offsets: number[] = [];
      let offset = 0;
      for (const char of text) {
        const value = typography(char);
        folded += value;
        for (let i = 0; i < value.length; i++) offsets.push(offset);
        offset += char.length;
      }
      const target = typography(quote),
        start = folded.indexOf(target);
      if (start >= 0) {
        const end = offsets[start + target.length - 1];
        const size = text.codePointAt(end)! > 0xffff ? 2 : 1;
        matches.push({
          passageId,
          quote: text.slice(offsets[start], end + size),
        });
      }
    }
    return (
      matches.find((match) => match.passageId === preferredId) ??
      (matches.length === 1 ? matches[0] : null)
    );
  };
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
          const quote = n(item.quote);
          if (quote.length >= 8 && !source?.includes(quote)) {
            const matches = [...pages].filter(([, text]) =>
              text.includes(quote),
            );
            // Exact, unique source identity only: never choose among duplicates
            // or alter a quotation to make it match. Version checks still run.
            if (matches.length === 1)
              return [{ ...item, passageId: matches[0][0] }];
            // Recover source typography/case only, then return the actual source
            // substring. No word insertion, deletion or paraphrase is allowed.
            const formatted = formattedMatch(quote, item.passageId);
            if (formatted) return [{ ...item, ...formatted }];
            const parts: string[] = item.quote
              .split(/(?<=[.!?।])\s+(?=[A-Z\u0900-\u097f])/)
              .map(n);
            if (
              parts.length > 1 &&
              parts.every((q) => q.length >= 8 && source?.includes(q))
            )
              return parts.map((quote) => ({ ...item, quote }));
            const locations = parts.map((q) =>
              [...pages].filter(
                ([, text]) => q.length >= 8 && text.includes(q),
              ),
            );
            if (
              parts.length > 1 &&
              locations.every((matches) => matches.length === 1)
            )
              return parts.map((quote, i) => ({
                ...item,
                quote,
                passageId: locations[i][0][0],
              }));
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
