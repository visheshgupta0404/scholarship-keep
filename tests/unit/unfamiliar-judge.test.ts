import { it, expect } from "vitest";
import {
  sourceClauses,
  isActionableClause,
  missingActionClauses,
} from "../../shared/source-review";
import { validateAnalysis } from "../../shared/grounding";
import { pair, sampleAnalysis, sampleDocuments } from "../../shared/sample";
import { calendarText } from "../../src/exports";
import type {
  SourceDocument,
  Analysis,
  Requirement,
} from "../../shared/schema";
const text =
  "If a student withdraws before 30 June 2027, the student must repay INR 12,000 within 21 days of written notice.";
it.each([
  "No application is required.",
  "No documents are required.",
  "There are no action deadlines in this letter.",
  "A transcript is not mandatory.",
])("does not invent an obligation from %s", (text) =>
  expect(isActionableClause(text)).toBe(false),
);
it("allows a genuinely informational empty plan", () => {
  const docs: SourceDocument[] = [
    {
      id: "info",
      name: "Information.pdf",
      role: "policy",
      pages: [
        {
          id: "i1",
          page: 1,
          text: "No application is required. No documents are required. There are no action deadlines in this letter.",
          method: "text",
        },
      ],
    },
  ];
  const a: Analysis = {
    title: pair("Information", "जानकारी"),
    summary: [
      {
        text: pair("No documents are required.", "कोई दस्तावेज़ आवश्यक नहीं है।"),
        citations: [{ passageId: "i1", quote: "No documents are required." }],
      },
    ],
    facts: [],
    requirements: [],
    concerns: [],
    missing: [],
  };
  expect(validateAnalysis(a, docs).requirements).toHaveLength(0);
});
it("keeps recommended steps visible despite not mandatory wording", () =>
  expect(
    isActionableClause(
      "A progress report is recommended but is not mandatory.",
    ),
  ).toBe(true));
it("detects a conditional repayment obligation cited only as a warning", () => {
  const a = structuredClone(sampleAnalysis),
    docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text += "\n" + text;
  a.concerns.push({
    id: "repay",
    title: pair("Repayment", "वापसी"),
    explanation: pair(text, "लिखित सूचना मिलने पर राशि वापस करनी होगी।"),
    citations: [{ passageId: docs[0].pages[0].id, quote: text }],
  });
  expect(
    missingActionClauses(a, docs).some((p) => p.text.includes("must repay")),
  ).toBe(true);
});
it("does not revive an old obligation from an explicitly revised document set", () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].role = "update";
  expect(missingActionClauses(sampleAnalysis, docs)).toHaveLength(0);
});
it("does not turn a withdrawal cutoff into a relative repayment due date", () => {
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text += "\n" + text;
  const a = structuredClone(sampleAnalysis);
  const req: Requirement = {
    id: "repay",
    title: pair("Conditional repayment", "सशर्त वापसी"),
    explanation: pair(text, "लिखित सूचना के बाद राशि वापस करनी होगी।"),
    action: pair(
      "Repay INR 12,000 within 21 days of written notice.",
      "लिखित सूचना के 21 दिनों के भीतर INR 12,000 वापस करें।",
    ),
    evidence: null,
    condition: pair(
      "Withdrawal before 30 June 2027.",
      "30 जून 2027 से पहले नाम वापस लेने पर।",
    ),
    obligation: "conditional",
    deadlineText: "30 June 2027",
    deadlineISO: "2027-06-30",
    consequence: null,
    needsClarification: false,
    citations: [{ passageId: docs[0].pages[0].id, quote: text }],
  };
  a.requirements.push(req);
  const validated = validateAnalysis(a, docs),
    r = validated.requirements.at(-1)!;
  expect(r.deadlineISO).toBeNull();
  expect(r.deadlineText).toBe("within 21 days of written notice");
  expect(calendarText(validated, docs, "en")).not.toContain(
    "DTSTART;VALUE=DATE:20270630",
  );
});

it("reconstructs negation and relative terms across physical PDF line wraps", () => {
  const clauses = sourceClauses(
    "DEVIKA INFORMATION SCHOLARSHIP\nAcademic year 2026-27\nNo application is required. No\ndocuments are required.\nThere are no action deadlines in this letter.",
  );
  expect(clauses.some((c) => c.includes("No documents are required."))).toBe(
    true,
  );
  expect(clauses.some((c) => isActionableClause(c))).toBe(false);
  const period = sourceClauses(
    "5. Withdrawal and other awards\nIf a student withdraws, the student must repay INR 12,000 within 21 days of\nwritten notice.",
  );
  expect(
    period.some((c) => c.includes("within 21 days of written notice")),
  ).toBe(true);
});
