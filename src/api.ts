import { respectRetryAfter, retryMilliseconds } from "./retry-window";
import {
  analysisSchema,
  answerSchema,
  comparisonSchema,
  type SourceDocument,
} from "../shared/schema";
import {
  validateAnalysis,
  validateAnswer,
  validateComparison,
} from "../shared/grounding";
type Provenance = {
  mode: "live" | "example";
  model: string;
  analysedAt: string;
};
async function call(operation: string, payload: unknown, signal?: AbortSignal) {
  if (retryMilliseconds())
    throw new Error(
      "Please wait for the retry countdown. Your workspace is preserved.",
    );
  const response = await fetch(`/api/${operation}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: signal ?? AbortSignal.timeout(75000),
  });
  const result = (await response.json()) as {
    error?: string;
    data: unknown;
    provenance: Provenance;
  };
  if (!response.ok) {
    if (response.status === 429)
      respectRetryAfter(response.headers.get("Retry-After"));
    throw new Error(result.error || "Unable to complete the request.");
  }
  return result;
}
export async function analyse(
  documents: SourceDocument[],
  signal?: AbortSignal,
  scopeAcknowledged = false,
) {
  const value = await call("analyse", { documents, scopeAcknowledged }, signal);
  return {
    data: validateAnalysis(analysisSchema.parse(value.data), documents),
    provenance: value.provenance,
  };
}
export async function ask(
  question: string,
  documents: SourceDocument[],
  signal?: AbortSignal,
  verify = false,
  scopeAcknowledged = false,
) {
  const value = await call(
    "ask",
    { question, documents, verify, scopeAcknowledged },
    signal,
  );
  return validateAnswer(answerSchema.parse(value.data), documents);
}
export async function compare(
  previous: SourceDocument[],
  documents: SourceDocument[],
  signal?: AbortSignal,
) {
  const value = await call("compare", { previous, documents }, signal);
  return validateComparison(
    comparisonSchema.parse(value.data),
    previous,
    documents,
  );
}
