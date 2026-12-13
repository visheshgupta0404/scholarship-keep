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
  expect(fetcher).toHaveBeenCalledTimes(3);
  const result = (await response.json()) as any;
  expect(
    result.data.requirements.some(
      (r: any) => r.origin === "source-review" && r.needsClarification,
    ),
  ).toBe(true);
});

it("B05: repair receives the actual failed result and typed field paths without weakening validation", async () => {
  const malformed = structuredClone(sampleAnalysis) as any;
  malformed.requirements[0].logic = null;
  const fetcher = vi
    .fn()
    .mockImplementationOnce(async () => payload(malformed))
    .mockImplementationOnce(async () => payload(sampleAnalysis));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(sampleDocuments), env);
  expect(response.status).toBe(200);
  const body = JSON.parse(fetcher.mock.calls[1][1].body);
  expect(body.systemInstruction.parts[0].text).toContain(
    "requirements.0.logic",
  );
  expect(
    JSON.parse(body.contents[0].parts[0].text).priorResultToCorrect
      .requirements[0].logic,
  ).toBeNull();
});

it("coverage repair adds missing actions without regenerating or losing an already valid plan", async () => {
  const docs = structuredClone(sampleDocuments);
  const quote =
    "If a student withdraws, the student must repay INR 12,000 within 21 days of written notice.";
  docs[0].pages[0].text += "\n" + quote;
  const r = {
    ...structuredClone(sampleAnalysis.requirements[0]),
    id: "r-academic",
    title: pair("Conditional repayment", "सशर्त वापसी"),
    explanation: pair(quote, "नाम वापस लेने पर वापसी।"),
    action: pair(
      "Repay INR 12,000 within 21 days of written notice.",
      "लिखित सूचना के 21 दिनों के भीतर INR 12,000 वापस करें।",
    ),
    condition: pair("If the student withdraws.", "नाम वापस लेने पर।"),
    evidence: null,
    obligation: "conditional",
    citations: [{ passageId: docs[0].pages[0].id, quote }],
  };
  const fetcher = vi
    .fn()
    .mockImplementationOnce(async () => payload(sampleAnalysis))
    .mockImplementationOnce(async () => payload({ requirements: [r] }));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(docs), env);
  expect(response.status).toBe(200);
  const result = (await response.json()) as any;
  expect(
    result.data.requirements.some(
      (r: any) => r.id === "r-academic" && r.action.en.includes("transcript"),
    ),
  ).toBe(true);
  expect(
    result.data.requirements.some(
      (r: any) =>
        r.action.en.includes("Repay INR 12,000") &&
        r.obligation === "conditional",
    ),
  ).toBe(true);
  expect(
    result.data.requirements.filter((r: any) => r.origin === "source-review"),
  ).toHaveLength(0);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("B04: a supported but incomplete broad answer is labeled uncertain and retains the cross-page source inventory", async () => {
  const answer = {
    status: "answered",
    text: pair(
      "Submit the transcript and attendance certificate.",
      "अंकतालिका और उपस्थिति प्रमाणपत्र जमा करें।",
    ),
    citations: [
      {
        passageId: "udaya-p1",
        quote:
          "Attach the preceding year's transcript AND an attendance certificate signed by the department.",
      },
    ],
    conditions: null,
    conditionCitations: [],
    unknowns: [],
    claims: [],
  };
  const fetcher = vi.fn().mockImplementation(async () => payload(answer));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(
    new Request("https://fixture.test/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documents: sampleDocuments,
        question: "Which documents do I need?",
      }),
    }),
    env,
  );
  expect(response.status).toBe(200);
  const result = (await response.json()) as any;
  expect(result.data.status).toBe("ambiguous");
  expect(
    result.data.documentInstructions.some((c: any) =>
      c.quote.includes("renewal form"),
    ),
  ).toBe(true);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("B05: invalid additive repair retains the validated base and visible unresolved clauses", async () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text +=
    "\nA signed report is recommended but is not mandatory.";
  const invalid = structuredClone(sampleAnalysis.requirements[0]);
  invalid.action.en = "Maintain CGPA 99.9.";
  const fetcher = vi
    .fn()
    .mockImplementationOnce(async () => payload(sampleAnalysis))
    .mockImplementation(async () => payload({ requirements: [invalid] }));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(docs), env);
  expect(response.status).toBe(200);
  const result = (await response.json()) as any;
  expect(result.provenance.coverageRepairRejected).toBe(true);
  expect(
    result.data.requirements.some((r: any) => r.action.en.includes("99.9")),
  ).toBe(false);
  expect(
    result.data.requirements.some(
      (r: any) =>
        r.origin === "source-review" &&
        r.citations[0].quote.includes("signed report"),
    ),
  ).toBe(true);
  expect(fetcher).toHaveBeenCalledTimes(3);
});

it("B04: rejected numeric answer returns only uncertain, exact source instructions after bounded repair", async () => {
  const invalid = {
    status: "answered",
    text: pair("Submit 99 documents.", "99 दस्तावेज़ जमा करें।"),
    citations: [
      {
        passageId: "udaya-p1",
        quote:
          "Attach the preceding year's transcript AND an attendance certificate signed by the department.",
      },
    ],
    conditions: null,
    conditionCitations: [],
    unknowns: [],
    claims: [],
  };
  const fetcher = vi.fn().mockImplementation(async () => payload(invalid));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(
    new Request("https://fixture.test/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documents: sampleDocuments,
        question: "Which documents do I need?",
      }),
    }),
    env,
  );
  const result = (await response.json()) as any;
  expect(response.status).toBe(200);
  expect(result.data.status).toBe("ambiguous");
  expect(result.data.text.en).not.toContain("99");
  expect(result.data.claims).toEqual([]);
  expect(
    result.data.documentInstructions.some((c: any) =>
      c.quote.includes("renewal form"),
    ),
  ).toBe(true);
  expect(result.provenance.sourceInstructionsOnly).toBe(true);
  expect(fetcher).toHaveBeenCalledTimes(2);
});

it("B05: one final targeted repair can fix a rejected coverage addition without regenerating the base", async () => {
  const docs = structuredClone(sampleDocuments);
  const quote =
    "If a student withdraws, the student must repay INR 12,000 within 21 days of written notice.";
  docs[0].pages[0].text += "\n" + quote;
  const task = {
    ...structuredClone(sampleAnalysis.requirements[0]),
    id: "repay",
    title: pair("Repayment", "वापसी"),
    explanation: pair(quote, "नाम वापस लेने पर वापसी।"),
    action: pair(
      "Repay INR 12,000 within 21 days of written notice.",
      "लिखित सूचना के 21 दिनों के भीतर INR 12,000 वापस करें।",
    ),
    condition: pair("If the student withdraws.", "नाम वापस लेने पर।"),
    evidence: null,
    obligation: "conditional",
    citations: [{ passageId: docs[0].pages[0].id, quote }],
  };
  const fetcher = vi
    .fn()
    .mockImplementationOnce(async () => payload(sampleAnalysis))
    .mockImplementationOnce(async () =>
      payload({
        requirements: [
          { ...task, action: pair("Repay INR 99,000.", "INR 99,000 वापस करें।") },
        ],
      }),
    )
    .mockImplementationOnce(async () => payload({ requirements: [task] }));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(docs), env);
  expect(response.status).toBe(200);
  const result = (await response.json()) as any;
  expect(
    result.data.requirements.some(
      (r: any) =>
        r.action.en.includes("Repay INR 12,000") &&
        r.obligation === "conditional",
    ),
  ).toBe(true);
  expect(
    result.data.requirements.some((r: any) => r.origin === "source-review"),
  ).toBe(false);
  expect(result.provenance.repairAttempt).toBe(2);
  expect(fetcher).toHaveBeenCalledTimes(3);
});

it("B05: a single provider transport timeout gets one bounded retry", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValueOnce(
      new DOMException("Provider timed out", "TimeoutError"),
    )
    .mockImplementationOnce(async () => payload(sampleAnalysis));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(sampleDocuments), env);
  expect(response.status).toBe(200);
  const result = (await response.json()) as any;
  expect(result.provenance.transportRetries).toBe(1);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it("B05: repeated provider timeouts stop after two requests and return a preserved-workspace error", async () => {
  const fetcher = vi
    .fn()
    .mockRejectedValue(new DOMException("Provider timed out", "TimeoutError"));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(sampleDocuments), env);
  expect(response.status).toBe(504);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
