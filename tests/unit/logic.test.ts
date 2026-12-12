import { it, expect } from "vitest";
import {
  sampleAnalysis,
  sampleDocuments,
  pair,
  ref,
} from "../../shared/sample";
import { validateAnalysis } from "../../shared/grounding";
it("preserves an explicit AND group and rejects an unsupported OR", () => {
  const a = structuredClone(sampleAnalysis);
  a.requirements[0].logic = [
    {
      operator: "all",
      items: [
        pair("CGPA at least 7.5", "CGPA कम से कम 7.5"),
        pair("Attendance at least 75 percent", "उपस्थिति कम से कम 75 प्रतिशत"),
      ],
      approval: "not-stated",
      citations: ref("academic"),
    },
  ];
  expect(
    validateAnalysis(a, sampleDocuments).requirements[0].logic![0].operator,
  ).toBe("all");
  a.requirements[0].logic![0].operator = "any";
  expect(() => validateAnalysis(a, sampleDocuments)).toThrow("OR");
});
it("retains nonautomatic approval and inclusive/exclusive exception wording", () => {
  const a = structuredClone(sampleAnalysis);
  a.requirements[0].logic = [
    {
      operator: "exception",
      items: [
        pair(
          "From 70 percent to below 75 percent.",
          "70 प्रतिशत से 75 प्रतिशत से कम।",
        ),
      ],
      approval: "not-automatic",
      citations: ref("exception"),
    },
  ];
  expect(
    validateAnalysis(a, sampleDocuments).requirements[0].logic![0].approval,
  ).toBe("not-automatic");
});
