import fs from "node:fs/promises";
import { sampleDocuments, updateDocument } from "../shared/sample.ts";
const base = process.env.APP_URL || "http://127.0.0.1:5173";
const records = [];
async function call(op, payload) {
  const started = Date.now();
  const response = await fetch(`${base}/api/${op}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(80000),
  });
  const value = await response.json();
  records.push({
    operation: op,
    status: response.status,
    durationMs: Date.now() - started,
    result: value,
  });
  await fs.mkdir("evaluation", { recursive: true });
  await fs.writeFile(
    "evaluation/live-results.json",
    JSON.stringify({ base, runAt: new Date().toISOString(), records }, null, 2),
  );
  if (!response.ok)
    throw new Error(`${op}: ${response.status}: ${value.error}`);
  return value.data;
}
const health = await (await fetch(`${base}/api/health`)).json();
if (!health.aiConfigured)
  throw new Error(
    "A server-side key is not configured. No live evaluation ran.",
  );
const analysis = await call("analyse", { documents: sampleDocuments });
const observations = {
  requirements: analysis.requirements.length,
  deadlinePresent: analysis.requirements.some(
    (r) => r.deadlineISO === "2027-01-15",
  ),
  tuitionAmountPresent: analysis.facts.some(
    (f) => f.value.includes("40,000") || f.value.includes("40000"),
  ),
  bilingual: analysis.summary.every((s) => s.text.en && s.text.hi),
};
console.log("Live analysis:", JSON.stringify(observations));
const answer = await call("ask", {
  documents: sampleDocuments,
  question: "What exact date will the scholarship money be paid?",
});
console.log("Unstated payment question:", answer.status);
const comparison = await call("compare", {
  previous: sampleDocuments,
  documents: [updateDocument],
});
console.log(
  "Live comparison:",
  comparison.applicability,
  ";",
  comparison.changes.length,
  "changes",
);
await fs.writeFile(
  "evaluation/live-observations.json",
  JSON.stringify(
    {
      observations,
      unknownAnswerStatus: answer.status,
      comparisonScope: comparison.applicability,
      note: "Small fictional authored-fixture smoke test; not general accuracy or user research.",
    },
    null,
    2,
  ),
);
