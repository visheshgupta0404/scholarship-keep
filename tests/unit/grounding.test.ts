import { describe, it, expect } from "vitest";
import { analysisSchema } from "../../shared/schema";
import {
  checkCitations,
  checkDocuments,
  parseExplicitDate,
  validateAnalysis,
  validateAnswer,
  validateComparison,
} from "../../shared/grounding";
import {
  sampleAnalysis,
  sampleDocuments,
  pair,
  updateDocument,
} from "../../shared/sample";
describe("source-grounded analysis", () => {
  it("accepts the manually authored fictional plan and both languages", () => {
    const a = validateAnalysis(
      analysisSchema.parse(sampleAnalysis),
      sampleDocuments,
    );
    expect(a.requirements).toHaveLength(6);
    expect(a.summary[0].text.hi.length).toBeGreaterThan(10);
  });
  it("rejects fabricated evidence", () =>
    expect(() =>
      checkCitations(
        [
          {
            passageId: "udaya-p1",
            quote: "Everyone is automatically approved.",
          },
        ],
        sampleDocuments,
      ),
    ).toThrow());
  it("rejects a valid quote attributed to the wrong page", () =>
    expect(() =>
      checkCitations(
        [
          {
            passageId: "udaya-p1",
            quote: "Submit the renewal form and required documents",
          },
        ],
        sampleDocuments,
      ),
    ).toThrow());
  it("rejects unsupported amounts", () => {
    const a = structuredClone(sampleAnalysis);
    a.facts[0].value = "INR 90,000";
    expect(() => validateAnalysis(a, sampleDocuments)).toThrow("numerical");
  });
  it("rejects an invented threshold in an action despite a valid citation", () => {
    const a = structuredClone(sampleAnalysis);
    a.requirements[0].action.en = "Maintain a CGPA of 9.9.";
    expect(() => validateAnalysis(a, sampleDocuments)).toThrow("numerical");
  });
  it("disables invented calendar dates", () => {
    const a = structuredClone(sampleAnalysis);
    a.requirements.find((r) => r.id === "r-submit")!.deadlineISO = "2027-01-22";
    expect(
      validateAnalysis(a, sampleDocuments).requirements.find(
        (r) => r.id === "r-submit",
      )!.deadlineISO,
    ).toBeNull();
  });
  it("keeps relative/ambiguous and impossible dates out of calendars", () => {
    expect(parseExplicitDate("within 7 days")).toBeNull();
    expect(parseExplicitDate("15 January 2027 to 22 January 2027")).toBeNull();
    expect(parseExplicitDate("2027-01-15 or 2027-01-22")).toBeNull();
    expect(parseExplicitDate("01/02/2027")).toBeNull();
    expect(parseExplicitDate("31 February 2027")).toBeNull();
    expect(parseExplicitDate("15 January 2027")).toBe("2027-01-15");
  });
  it("rejects an answered question with no evidence", () =>
    expect(() =>
      validateAnswer(
        { status: "answered", text: pair("Approved", "स्वीकृत"), citations: [] },
        sampleDocuments,
      ),
    ).toThrow());
  it("allows an explicit unknown without invented citations", () =>
    expect(
      validateAnswer(
        {
          status: "not-stated",
          text: pair("Not stated", "नहीं बताया गया"),
          citations: [],
        },
        sampleDocuments,
      ).status,
    ).toBe("not-stated"));
  it("rejects truncated/unreadable pages and too many documents", () => {
    const d = structuredClone(sampleDocuments);
    d[0].pages[0].text = "";
    expect(() => checkDocuments(d)).toThrow("readable");
    expect(() =>
      checkDocuments([
        ...sampleDocuments,
        ...sampleDocuments,
        ...sampleDocuments,
        ...sampleDocuments,
      ]),
    ).toThrow();
  });
  it("requires both sides of a changed clause", () =>
    expect(() =>
      validateComparison(
        {
          applicability: "same-scope",
          explanation: pair("Test", "जाँच"),
          changes: [
            {
              id: "x",
              type: "changed",
              title: pair("Date", "तिथि"),
              explanation: pair("Changed", "बदला"),
              before: [],
              after: [],
              requiresClarification: false,
            },
          ],
        },
        sampleDocuments,
        [updateDocument],
      ),
    ).toThrow());
  it("preserves AND and the explicit medical exception in the authored fixture", () => {
    expect(sampleAnalysis.requirements[0].condition?.en).toContain("AND");
    expect(
      sampleAnalysis.requirements.find((r) => r.id === "r-medical")!.condition
        ?.en,
    ).toContain("not automatic");
    expect(
      sampleAnalysis.requirements.find((r) => r.id === "r-submit")!.consequence
        ?.en,
    ).toContain("unless");
  });
});
