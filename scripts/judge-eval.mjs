import fs from "node:fs/promises";
const base = process.env.APP_URL || "http://127.0.0.1:5173";
const documents = [
  {
    id: "prerna-policy",
    name: "Prerna fictional renewal policy",
    role: "policy",
    pages: [
      {
        id: "prerna-p1",
        page: 1,
        method: "text",
        text: `PRERNA GRANT — FICTIONAL PUBLIC TEST POLICY. Academic year 2026-27.
The award is INR 25,000 for tuition only. Hostel costs are not covered.
Renewal requires CGPA of at least 8.0 AND attendance of at least 80 percent.
Students with attendance from 75 percent to below 80 percent may request an exception with a medical certificate AND written approval from the scholarship office. Approval is not automatic.
Submit an enrolment letter OR a bonafide certificate; either one is sufficient. Do not require both.`,
      },
      {
        id: "prerna-p2",
        page: 2,
        method: "text",
        text: `PRERNA GRANT — FICTIONAL PUBLIC TEST POLICY. Academic year 2026-27.
Submit the renewal form and supporting documents by 20 February 2027 through the college portal. Late submissions require a written extension from the office.
A progress report is recommended but is not a required renewal document.
This policy does not specify a payment date. Ask the scholarship office for clarification.`,
      },
    ],
  },
];
const records = [];
async function call(op, payload) {
  const start = Date.now();
  const r = await fetch(`${base}/api/${op}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(80000),
  });
  const value = await r.json();
  records.push({
    operation: op,
    status: r.status,
    durationMs: Date.now() - start,
    result: value,
  });
  await fs.writeFile(
    "evaluation/judge-audit.json",
    JSON.stringify(
      { runAt: new Date().toISOString(), base, documents, records },
      null,
      2,
    ),
  );
  if (!r.ok) throw Error(`${op}: ${r.status}: ${value.error}`);
  return value.data;
}
const analysis = await call("analyse", { documents });
console.log("Analysis:", JSON.stringify(analysis));
const alternative = await call("ask", {
  documents,
  question:
    "Must I submit both an enrolment letter and a bonafide certificate?",
});
const unknown = await call("ask", {
  documents,
  question: "On exactly which date will the money reach my bank account?",
});
console.log("Alternative documents:", JSON.stringify(alternative));
console.log("Unknown payment:", JSON.stringify(unknown));
if (unknown.status !== "not-stated")
  throw Error("Unknown payment was not marked not-stated");
if (!analysis.requirements.some((r) => r.deadlineISO === "2027-02-20"))
  throw Error("Explicit deadline not preserved");
