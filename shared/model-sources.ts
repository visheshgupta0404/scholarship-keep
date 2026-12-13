import type { SourceDocument } from "./schema";
// Keep opaque browser UUIDs out of the model's reference-copying task. Alias
// identity only; never change source text. Restore original IDs before validation.
export function modelSources(
  documents: SourceDocument[],
  previous: SourceDocument[] = [],
) {
  const originalToAlias = new Map<string, string>(),
    aliasToOriginal = new Map<string, string>();
  let page = 0,
    document = 0;
  const aliasDocuments = (docs: SourceDocument[]) =>
    docs.map((d) => ({
      ...d,
      id: `doc${++document}`,
      pages: d.pages.map((p) => {
        const alias = `p${++page}`;
        originalToAlias.set(p.id, alias);
        aliasToOriginal.set(alias, p.id);
        return { ...p, id: alias };
      }),
    }));
  const before = aliasDocuments(previous),
    current = aliasDocuments(documents);
  const refs = (value: unknown, map: Map<string, string>): unknown =>
    Array.isArray(value)
      ? value.map((v) => refs(v, map))
      : value && typeof value === "object"
        ? Object.fromEntries(
            Object.entries(value).map(([k, v]) => [
              k,
              k === "passageId" && typeof v === "string"
                ? (map.get(v) ?? v)
                : refs(v, map),
            ]),
          )
        : value;
  return {
    documents: current,
    previous: before,
    toModel: (v: unknown) => refs(v, originalToAlias),
    fromModel: (v: unknown) => refs(v, aliasToOriginal),
  };
}
