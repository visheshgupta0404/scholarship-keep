import { it, expect, vi, afterEach } from "vitest";
import worker from "../../worker/index";
import {
  sampleDocuments,
  sampleAnalysis,
  pair,
  ref,
} from "../../shared/sample";
afterEach(() => vi.unstubAllGlobals());
const env: CloudflareBindings = {
  GEMINI_API_KEY: "test-only-not-a-real-key",
  GEMINI_MODEL: "gemini-3.1-flash-lite",
  API_LIMITER: { limit: async () => ({ success: true }) },
  ASSETS: {
    fetch: async () => new Response("fixture"),
    connect: () => {
      throw new Error("Unused test socket");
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
const request = () =>
  new Request("https://fixture.test/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      documents: sampleDocuments,
      question: "How much is the award?",
      verify: true,
    }),
  });
it("rejects colliding comparison versions before model transport", async () => {
  const fetcher = vi.fn();
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(
    new Request("https://fixture.test/api/compare", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        documents: sampleDocuments,
        previous: sampleDocuments,
      }),
    }),
    env,
  );
  expect(response.status).toBe(400);
  expect(fetcher).not.toHaveBeenCalled();
});
it("rejects whitespace-only model evidence after bounded repair", async () => {
  const fake = {
    status: "answered",
    text: pair("Renewal is guaranteed.", "नवीनीकरण की गारंटी है।"),
    citations: [{ passageId: "udaya-p1", quote: "          " }],
    conditions: null,
    unknowns: [],
    claims: [],
  };
  const fetcher = vi.fn().mockImplementation(async () => payload(fake));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(request(), env);
  expect(response.status).toBe(422);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it.each(["supported", "unsupported", "uncertain", "malformed", "quota"])(
  "bounds actual Worker verification transport for %s",
  async (mode) => {
    const generation = {
      status: "answered",
      text: pair("INR 40,000", "INR 40,000"),
      conditions: null,
      unknowns: [],
      claims: [
        { text: pair("INR 40,000", "INR 40,000"), citations: ref("coverage") },
      ],
      citations: ref("coverage"),
      verification: "reviewed",
    };
    const fetcher = vi.fn().mockResolvedValueOnce(payload(generation));
    fetcher.mockResolvedValueOnce(
      mode === "quota"
        ? new Response("quota", { status: 429 })
        : payload(
            mode === "malformed"
              ? {}
              : {
                  verdict: mode,
                  checkedClaims: 2,
                  citations: ref("coverage"),
                  reason: pair("Reviewed", "समीक्षा"),
                },
          ),
    );
    vi.stubGlobal("fetch", fetcher);
    const response = await worker.fetch(request(), env);
    const result = (await response.json()) as {
      data: { verification: string; status: string };
    };
    expect(response.status).toBe(200);
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(result.data.verification).toBe(
      mode === "supported" ? "reviewed" : "needs-review",
    );
    expect(result.data.status).toBe(
      mode === "supported" ? "answered" : "ambiguous",
    );
  },
);
it("does not add a verification call after generation quota failure", async () => {
  const fetcher = vi
    .fn()
    .mockResolvedValue(new Response("quota", { status: 429 }));
  vi.stubGlobal("fetch", fetcher);
  expect((await worker.fetch(request(), env)).status).toBe(429);
  expect(fetcher).toHaveBeenCalledTimes(1);
});
it.each(["scope", "ocr"])(
  "blocks invalid %s before model transport",
  async (mode) => {
    const docs = structuredClone(sampleDocuments);
    if (mode === "scope") docs[0].pages[0].text += "\nAcademic year 2029-30";
    else {
      docs[0].pages[0].method = "ocr";
      docs[0].pages[0].ocrQuality = {
        confidence: 50,
        reviewed: false,
        suspectTokens: [{ text: "7.5", confidence: 40 }],
      };
    }
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    const response = await worker.fetch(
      new Request("https://fixture.test/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documents: docs }),
      }),
      env,
    );
    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  },
);
it.each(["ask-scope", "compare-original-ocr"])(
  "checks the remaining %s boundary without model use",
  async (mode) => {
    const docs = structuredClone(sampleDocuments);
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    if (mode === "ask-scope")
      docs[0].pages[0].text += "\nAcademic year 2029-30";
    else {
      docs[0].pages[0].method = "ocr";
      docs[0].pages[0].ocrQuality = {
        confidence: 40,
        reviewed: false,
        suspectTokens: [],
      };
    }
    const op = mode === "ask-scope" ? "ask" : "compare";
    const body =
      mode === "ask-scope"
        ? { documents: docs, question: "What applies?" }
        : { documents: sampleDocuments, previous: docs };
    const response = await worker.fetch(
      new Request(`https://fixture.test/api/${op}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }),
      env,
    );
    expect(response.status).toBe(400);
    expect(fetcher).not.toHaveBeenCalled();
  },
);

it("reports model evidence rejection as a recoverable result failure after two attempts", async () => {
  const invalid = structuredClone(sampleAnalysis);
  invalid.requirements[0].logic = [
    {
      operator: "all",
      items: [pair("Form", "फॉर्म"), pair("Transcript", "अंकतालिका")],
      approval: "not-stated",
      citations: [
        {
          passageId: "udaya-p1",
          quote: "The annual award is INR 40,000 for tuition fees only.",
        },
      ],
    },
  ];
  const fetcher = vi.fn().mockImplementation(async () => payload(invalid));
  vi.stubGlobal("fetch", fetcher);
  const response = await worker.fetch(
    new Request("https://fixture.test/api/analyse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ documents: sampleDocuments }),
    }),
    env,
  );
  expect(response.status).toBe(422);
  expect(fetcher).toHaveBeenCalledTimes(2);
  const body = (await response.json()) as { error: string; data?: unknown };
  expect(body.error).toContain("workspace is preserved");
  expect(body.error).not.toContain("AND conditions");
  expect(body.data).toBeUndefined();
});
