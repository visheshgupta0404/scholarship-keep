import { it, expect } from "vitest";
import { analysisSchema } from "../../shared/schema";
import { providerSchema } from "../../shared/provider-schema";
it("keeps structural requirements but removes expensive nested grammar bounds", () => {
  const text = JSON.stringify(providerSchema(analysisSchema));
  expect(text).toContain('"required"');
  expect(text).toContain("deadlineISO");
  expect(text).toContain('"enum"');
  expect(text).not.toContain("maxItems");
  expect(text).not.toContain("minLength");
  expect(analysisSchema.safeParse({}).success).toBe(false);
});
