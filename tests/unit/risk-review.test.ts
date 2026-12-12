import { expect, it } from "vitest";
import { addExplicitRiskWarnings } from "../../shared/risk-review";
import { sampleAnalysis, sampleDocuments } from "../../shared/sample";
import { checkCitations } from "../../shared/grounding";

it("does not revive original rules when the document set contains a revision", () => {
  const a = structuredClone(sampleAnalysis);
  a.concerns = [];
  const docs = structuredClone(sampleDocuments);
  docs[0].role = "update";
  expect(addExplicitRiskWarnings(a, docs).concerns).toEqual([]);
});

it("recovers omitted explicit cost/late/approval/overlap warnings with real quotes, idempotently", () => {
  const a = structuredClone(sampleAnalysis);
  a.concerns = [];
  addExplicitRiskWarnings(a, sampleDocuments);
  expect(a.concerns.map((c) => c.id)).toEqual(
    expect.arrayContaining([
      "source-rule-excluded-costs",
      "source-rule-late-submission",
      "source-rule-no-guarantee",
      "source-rule-overlap",
    ]),
  );
  for (const c of a.concerns) checkCitations(c.citations, sampleDocuments);
  const length = a.concerns.length;
  addExplicitRiskWarnings(a, sampleDocuments);
  expect(a.concerns).toHaveLength(length);
});
it("does not invent a warning from an unrelated use of not covered", () => {
  const a = structuredClone(sampleAnalysis);
  a.concerns = [];
  const docs = structuredClone(sampleDocuments);
  docs[0].pages = [
    {
      ...docs[0].pages[0],
      text: "The timetable is not covered in this notice. Ask the office for a copy.",
    },
  ];
  expect(addExplicitRiskWarnings(a, docs).concerns).toEqual([]);
});
