import fs from "node:fs/promises";
const base = process.env.APP_URL || "http://127.0.0.1:5173";
const corpus = JSON.parse(
  await fs.readFile("evaluation/reliability-corpus.json", "utf8"),
);
const records = [];
if (process.env.EVAL_INITIAL_WAIT === "1")
  await new Promise((resolve) => setTimeout(resolve, 60000));
for (const [index, c] of corpus.cases.entries()) {
  if (index) await new Promise((resolve) => setTimeout(resolve, 15000));
  const scope = c.expectedStatus === "scope-block";
  const started = Date.now();
  try {
    const response = await fetch(`${base}/api/${scope ? "analyse" : "ask"}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documents: c.documents, question: c.question }),
      signal: AbortSignal.timeout(80000),
    });
    const result = await response.json();
    const passed = scope
      ? !response.ok && /different/.test(result.error ?? "")
      : response.ok &&
        result.data.status === c.expectedStatus &&
        new RegExp(c.expectedEnglishPattern, "i").test(result.data.text.en);
    records.push({
      id: c.id,
      status: response.status,
      passed,
      durationMs: Date.now() - started,
      result,
    });
    console.log(c.id, response.status, passed ? "PASS" : "NEEDS REVIEW");
  } catch (error) {
    records.push({ id: c.id, passed: false, error: error.message });
    console.log(c.id, "TRANSPORT FAILURE");
  }
  await fs.writeFile(
    process.env.EVAL_OUTPUT || "evaluation/reliability-live-results.json",
    JSON.stringify(
      {
        base,
        runAt: new Date().toISOString(),
        note: "Single paced run over authored fictional cases. Regex assertions are limited smoke checks, not general accuracy. No selective retry or paid fallback.",
        records,
      },
      null,
      2,
    ),
  );
}
console.log(
  "Completed",
  records.length,
  "cases;",
  records.filter((r) => r.passed).length,
  "met frozen expectations.",
);
if (records.some((r) => !r.passed)) process.exitCode = 1;
