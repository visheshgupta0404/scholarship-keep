import { z } from "zod";
// Keep the provider grammar small. Bounds remain enforced by Zod after inference.
// Nested bounded arrays made the live provider reject the original grammar.
export function providerSchema(schema: z.ZodType) {
  const value = z.toJSONSchema(schema) as Record<string, unknown>;
  const bounds = new Set([
    "$schema",
    "minItems",
    "maxItems",
    "minLength",
    "maxLength",
    "minimum",
    "maximum",
  ]);
  function simplify(node: unknown): unknown {
    if (Array.isArray(node)) return node.map(simplify);
    if (node && typeof node === "object")
      return Object.fromEntries(
        Object.entries(node)
          .filter(([key]) => !bounds.has(key))
          .map(([key, item]) => [key, simplify(item)]),
      );
    return node;
  }
  return simplify(value);
}
