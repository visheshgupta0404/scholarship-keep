import { z } from "zod";
import {
  bilingual,
  citationSchema,
  type Answer,
  type SourceDocument,
} from "./schema";
import { checkCitations } from "./grounding";
export const verificationSchema = z.object({
  verdict: z.enum(["supported", "unsupported", "uncertain"]),
  checkedClaims: z.number().int().min(1),
  citations: z.array(citationSchema).max(10),
  reason: bilingual,
});
export const claimCount = (answer: Answer) =>
  1 +
  (answer.claims?.length ?? 0) +
  (answer.conditions ? 1 : 0) +
  (answer.unknowns?.length ?? 0);
export async function reviewAnswer(
  answer: Answer,
  docs: SourceDocument[],
  run: () => Promise<unknown>,
): Promise<Answer> {
  try {
    const review = verificationSchema.parse(await run());
    checkCitations(review.citations, docs);
    if (
      review.verdict === "supported" &&
      review.checkedClaims === claimCount(answer) &&
      review.citations.length
    )
      return { ...answer, verification: "reviewed" };
  } catch {
    /* Verification is bounded and fail-closed; preserve source access, not an unchecked claim. */
  }
  return {
    status: "ambiguous",
    text: {
      en: "The extra source check could not support every part of the answer. Check the quoted source or ask the scholarship office before acting.",
      hi: "अतिरिक्त स्रोत जाँच उत्तर के हर भाग की पुष्टि नहीं कर सकी। निर्णय से पहले उद्धृत स्रोत देखें या छात्रवृत्ति कार्यालय से पूछें।",
    },
    documentInstructions: answer.documentInstructions,
    citations: answer.citations,
    conditions: null,
    unknowns: [],
    claims: [],
    verification: "needs-review",
  };
}
