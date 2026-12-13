import { z } from "zod";

export const bilingual = z.object({
  en: z.string().min(1),
  hi: z.string().min(1),
});
export type Bilingual = z.infer<typeof bilingual>;
export type Language = "en" | "hi";
export const citationSchema = z.object({
  passageId: z.string().trim().min(1),
  quote: z.string().trim().min(8).max(1800),
});
export const citations = z.array(citationSchema).min(1).max(8);
export const documentSchema = z.object({
  id: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  role: z.enum(["policy", "award", "notice", "update"]),
  pages: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(100),
        page: z.number().int().min(1),
        text: z.string().max(40000),
        method: z.enum(["text", "ocr", "sample"]),
        ocrQuality: z
          .object({
            confidence: z.number().min(0).max(100),
            suspectTokens: z
              .array(
                z.object({
                  text: z.string().max(150),
                  confidence: z.number().min(0).max(100),
                }),
              )
              .max(100),
            reviewed: z.boolean(),
          })
          .optional(),
      }),
    )
    .min(1)
    .max(20),
});
export type SourceDocument = z.infer<typeof documentSchema>;
export const requirementSchema = z.object({
  origin: z.literal("source-review").optional(),
  id: z.string(),
  title: bilingual,
  explanation: bilingual,
  action: bilingual,
  evidence: bilingual.nullable(),
  condition: bilingual.nullable(),
  obligation: z.enum(["required", "conditional", "recommended"]),
  deadlineText: z.string().nullable(),
  deadlineISO: z.string().nullable(),
  consequence: bilingual.nullable(),
  needsClarification: z.boolean(),
  citations,
  logic: z
    .array(
      z.object({
        operator: z.enum(["all", "any", "exception"]),
        items: z
          .array(bilingual.extend({ citations: citations.optional() }))
          .min(1)
          .max(6),
        approval: z.enum(["not-automatic", "not-stated"]),
        citations,
      }),
    )
    .max(5)
    .optional(),
});
export const analysisSchema = z.object({
  title: bilingual,
  summary: z
    .array(z.object({ text: bilingual, citations }))
    .min(1)
    .max(8),
  facts: z
    .array(
      z.object({
        id: z.string(),
        label: bilingual,
        value: z.string(),
        kind: z.enum(["amount", "deadline", "period", "other"]),
        citations,
      }),
    )
    .max(30),
  requirements: z.array(requirementSchema).max(30),
  concerns: z
    .array(
      z.object({
        id: z.string(),
        title: bilingual,
        explanation: bilingual,
        citations,
      }),
    )
    .max(15),
  missing: z.array(bilingual).max(15),
});
export const answerSchema = z.object({
  documentInstructions: z.array(citationSchema).max(30).optional(),
  status: z.enum(["answered", "not-stated", "ambiguous"]),
  text: bilingual,
  citations: z.array(citationSchema).max(10),
  conditions: bilingual.nullable().optional(),
  conditionCitations: z.array(citationSchema).max(8).optional(),
  unknowns: z.array(bilingual).max(6).optional(),
  claims: z
    .array(z.object({ text: bilingual, citations }))
    .max(8)
    .optional(),
  verification: z
    .enum(["not-requested", "reviewed", "needs-review"])
    .optional(),
});
export const comparisonSchema = z.object({
  applicability: z.enum(["same-scope", "uncertain", "different-scope"]),
  explanation: bilingual,
  changes: z
    .array(
      z.object({
        id: z.string(),
        type: z.enum([
          "added",
          "removed",
          "changed",
          "conflicting",
          "unchanged",
        ]),
        title: bilingual,
        explanation: bilingual,
        before: z.array(citationSchema).max(6),
        after: z.array(citationSchema).max(6),
        requiresClarification: z.boolean(),
      }),
    )
    .max(25),
});
export type Citation = z.infer<typeof citationSchema>;
export type Analysis = z.infer<typeof analysisSchema>;
export type Requirement = z.infer<typeof requirementSchema>;
export type Answer = z.infer<typeof answerSchema>;
export type Comparison = z.infer<typeof comparisonSchema>;
export type TaskStatus = "todo" | "doing" | "done";
export const requestSchema = z.object({
  documents: z.array(documentSchema).min(1).max(3),
  question: z.string().max(1500).optional(),
  previous: z.array(documentSchema).max(3).optional(),
  verify: z.boolean().optional(),
  scopeAcknowledged: z.boolean().optional(),
});
export { LIMITS } from "./limits";
