import { it, expect, vi, afterEach } from "vitest";
import worker from "../../worker/index";
import { sampleAnalysis, sampleDocuments, pair } from "../../shared/sample";
afterEach(() => vi.unstubAllGlobals());
const env: CloudflareBindings = {
  GEMINI_API_KEY: "test-only-not-real",
  GEMINI_MODEL: "gemini-3.1-flash-lite",
  API_LIMITER: { limit: async () => ({ success: true }) },
  ASSETS: {
    fetch: async () => new Response(),
    connect: () => {
      throw Error("unused");
    },
  },
};
const payload = (data: unknown) =>
  Response.json({
    candidates: [
      {
        finishReason: "STOP",
        content: { parts: [{ text: JSON.stringify(data) }] },
      },
    ],
  });
const request = (documents: typeof sampleDocuments) =>
  new Request("https://fixture.test/api/analyse", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ documents }),
  });
it("uses the existing repair budget to recover a source obligation omitted from checklist actions", async () => {
  const docs = structuredClone(sampleDocuments),
    quote =
      "If a student withdraws, the student must repay INR 12,000 within 21 days of written notice.";
  docs[0].pages[0].text += "\n" + quote;
  const fixed = structuredClone(sampleAnalysis);
  fixed.requirements.push({
    id: "refund",
    title: pair("Conditional repayment", "सशर्त वापसी"),
    explanation: pair(quote, "शर्त लागू होने पर राशि वापस करनी होगी।"),
    action: pair(
      "Repay INR 12,000 within 21 days of written notice.",
      "लिखित सूचना के 21 दिनों के भीतर INR 12,000 वापस करें।",
    ),
    evidence: null,
    condition: pair("If the student withdraws.", "नाम वापस लेने पर।"),
    obligation: "conditional",
    deadlineText: null,
    deadlineISO: null,
    consequence: null,
    needsClarification: false,
    citations: [{ passageId: docs[0].pages[0].id, quote }],
  });
  const fetcher = vi
    .fn()
    .mockImplementationOnce(async () => payload(sampleAnalysis))
    .mockImplementationOnce(async () => payload(fixed));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(docs), env);
  expect(response.status).toBe(200);
  expect(fetcher).toHaveBeenCalledTimes(2);
  const repair = JSON.parse(
    JSON.parse(fetcher.mock.calls[1][1].body).contents[0].parts[0].text,
  );
  expect(repair.repairSourceClauses[0].quote).toContain("must repay");
});
it("preserves still-unresolved clauses as labeled review tasks without extra model calls", async () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text +=
    "\nA signed report is recommended but is not mandatory.";
  const fetcher = vi
    .fn()
    .mockImplementation(async () => payload(sampleAnalysis));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(docs), env);
  expect(response.status).toBe(200);
  expect(fetcher).toHaveBeenCalledTimes(2);
  const result = (await response.json()) as any;
  expect(
    result.data.requirements.some(
      (r: any) => r.origin === "source-review" && r.needsClarification,
    ),
  ).toBe(true);
});
