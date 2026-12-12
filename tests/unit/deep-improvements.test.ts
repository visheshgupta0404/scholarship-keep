import { it, expect, vi, afterEach } from "vitest";
import {
  sampleAnalysis,
  sampleDocuments,
  pair,
  ref,
} from "../../shared/sample";
import { validateAnalysis } from "../../shared/grounding";
import { reviewPassages } from "../../shared/source-review";
import { checklistImpact } from "../../shared/update-impact";
import { evidencePacket } from "../../shared/evidence-packet";
import { checkMeaning, checkLogicItem } from "../../shared/semantic";
import { respectRetryAfter, retryMilliseconds } from "../../src/retry-window";
afterEach(() => vi.useRealTimers());
it("rejects the reproduced negation with genuine evidence", () => {
  const a = structuredClone(sampleAnalysis);
  a.summary[0] = {
    text: pair(
      "The annual award is NOT INR 40,000 for tuition fees only.",
      "वार्षिक सहायता INR 40,000 नहीं है।",
    ),
    citations: ref("coverage"),
  };
  expect(() => validateAnalysis(a, sampleDocuments)).toThrow(/negated/);
});
it("rejects invented item documents even if an unrelated quote contains AND", () => {
  const a = structuredClone(sampleAnalysis);
  a.requirements[0].logic = [
    {
      operator: "all",
      items: [
        pair("Submit a passport", "पासपोर्ट जमा करें"),
        pair("Submit bank statements", "बैंक स्टेटमेंट जमा करें"),
      ],
      approval: "not-stated",
      citations: ref("coverage"),
    },
  ];
  expect(() => validateAnalysis(a, sampleDocuments)).toThrow(
    /logic item|required document/,
  );
});
it("does not accept an empty plan where the source has obligations", () => {
  const a = structuredClone(sampleAnalysis);
  a.requirements = [];
  expect(() => validateAnalysis(a, sampleDocuments)).toThrow(/empty plan/);
});
it("retains a background-only document without fabricating actions", () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].pages = [
    {
      id: "p",
      page: 1,
      text: "This fictional office describes its history and location.",
      method: "text",
    },
  ];
  const a = {
    title: pair("History", "इतिहास"),
    summary: [],
    facts: [],
    requirements: [],
    concerns: [],
    missing: [],
  };
  expect(validateAnalysis(a, docs).requirements).toHaveLength(0);
});
it.each(["above 75 percent", "at least 75 percent"])(
  "rejects contradicted upper bound %s",
  (claim) => {
    expect(() => checkMeaning(claim, ref("exception"))).toThrow(/bound/);
  },
);
it("retains supported bounds, real negated text and nonautomatic approval", () => {
  expect(() =>
    checkMeaning(
      "From 70 percent to below 75 percent. Approval is not automatic.",
      ref("exception"),
    ),
  ).not.toThrow();
  expect(() =>
    checkMeaning("The award is INR 40,000.", ref("coverage")),
  ).not.toThrow();
});
it("rejects an automatic approval claim over a nonautomatic quote", () => {
  expect(() =>
    checkMeaning("The exception is automatic", ref("exception")),
  ).toThrow(/approval/);
});
it("requires a whole-clause link rather than a small action quote", () => {
  const a = structuredClone(sampleAnalysis);
  a.requirements = a.requirements.map((r) => ({
    ...r,
    citations: [{ passageId: "udaya-p2", quote: "Submit the renewal form" }],
    logic: undefined,
  }));
  const row = reviewPassages(a, sampleDocuments).find((p) =>
    p.text.startsWith("Submit the renewal form"),
  );
  expect(row?.category).toBe("review");
  expect(row?.actionable).toBe(true);
});
it("maps changed tasks through before evidence and never carries completion", () => {
  const deadline = sampleAnalysis.requirements.find((r) => r.deadlineISO)!;
  const comparison = {
    applicability: "same-scope" as const,
    explanation: pair("change", "बदलाव"),
    changes: [
      {
        id: "changed-date",
        type: "changed" as const,
        title: pair("date", "तिथि"),
        explanation: pair("date changed", "तिथि बदली"),
        before: deadline.citations,
        after: [
          { passageId: "new", quote: "The new deadline is 22 January 2027." },
        ],
        requiresClarification: false,
      },
    ],
  };
  const rows = checklistImpact(sampleAnalysis, comparison, {
    [deadline.id]: "done",
  });
  expect(rows.find((r) => r.task.id === deadline.id)).toMatchObject({
    reviewAgain: true,
    previousStatus: "done",
  });
  comparison.applicability = "uncertain" as "same-scope";
  expect(checklistImpact(sampleAnalysis, comparison, {})[0].uncertain).toBe(
    true,
  );
});
it("exports source identity and unresolved clauses without binary files or whole pages", () => {
  const packet = evidencePacket(sampleAnalysis, sampleDocuments, "en", {}, {});
  expect(packet.format).toContain("evidence");
  expect(packet.documents[0].pages[0]).not.toHaveProperty("text");
  expect(packet.requirements[0]).toHaveProperty("personalStatus", "todo");
  expect(packet).toHaveProperty("unresolvedClauses");
});
it("honors retry-after and expires without a network retry", () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2030-01-01T00:00:00Z"));
  respectRetryAfter("12");
  expect(retryMilliseconds()).toBe(12000);
  vi.advanceTimersByTime(12001);
  expect(retryMilliseconds()).toBe(0);
  respectRetryAfter("Tue, 01 Jan 2030 00:00:30 GMT");
  expect(retryMilliseconds()).toBe(17999);
  vi.advanceTimersByTime(18000);
  expect(retryMilliseconds()).toBe(0);
});

it("checks explicit Hindi bounds and Devanagari numerals without claiming translation accuracy", () => {
  expect(() =>
    checkMeaning("उपस्थिति कम से कम ७५ प्रतिशत हो।", ref("exception")),
  ).toThrow(/bound/);
  expect(() =>
    checkMeaning("उपस्थिति ७५ प्रतिशत से कम हो।", ref("exception")),
  ).not.toThrow();
});

it("accepts separately cited items and approval when their parent quote explicitly establishes the same conjunction", () => {
  const a = structuredClone(sampleAnalysis);
  const r = a.requirements[0];
  r.citations = ref("exception");
  r.logic = [
    {
      operator: "all",
      items: [
        {
          ...pair("Medical certificate", "चिकित्सा प्रमाण पत्र"),
          citations: [
            {
              passageId: "udaya-p1",
              quote: "submitting a medical certificate",
            },
          ],
        },
        {
          ...pair(
            "Written approval from the scholarship office",
            "छात्रवृत्ति कार्यालय से लिखित अनुमोदन",
          ),
          citations: [
            {
              passageId: "udaya-p1",
              quote: "written approval from the scholarship office",
            },
          ],
        },
      ],
      approval: "not-automatic",
      citations: [
        { passageId: "udaya-p1", quote: "The exception is not automatic." },
      ],
    },
  ];
  // Keep unrelated requirement claims grounded with their original refs as well.
  r.citations.push(...ref("academic"));
  expect(
    validateAnalysis(
      a,
      sampleDocuments,
    ).requirements[0].logic![0].citations.some((c) =>
      c.quote.includes("medical certificate and written approval"),
    ),
  ).toBe(true);
});

it("supports Hindi-source item evidence without requiring English words in that quote", () => {
  const refs = [
    {
      passageId: "hi",
      quote: "चिकित्सा प्रमाण पत्र और कार्यालय की लिखित स्वीकृति आवश्यक है।",
    },
  ];
  expect(() =>
    checkLogicItem(pair("Medical certificate", "चिकित्सा प्रमाण पत्र"), refs),
  ).not.toThrow();
  expect(() =>
    checkLogicItem(pair("Written approval", "लिखित अनुमोदन"), refs),
  ).not.toThrow();
  expect(() => checkLogicItem(pair("Passport", "पासपोर्ट"), refs)).toThrow();
});
