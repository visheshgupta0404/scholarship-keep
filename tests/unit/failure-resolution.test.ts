import { it, expect } from "vitest";
import { splitExactCitations } from "../../shared/citation-resolution";
import { addSourceReviewTasks } from "../../shared/review-tasks";
import { reviewPassages } from "../../shared/source-review";
import { pair, sampleAnalysis, sampleDocuments } from "../../shared/sample";
it("splits only independently exact noncontiguous quotations", () => {
  const docs = [
    {
      ...sampleDocuments[0],
      pages: [
        {
          ...sampleDocuments[0].pages[0],
          text: "Submit the signed form. Late applications are rejected. Renewal is not automatic.",
        },
      ],
    },
  ];
  const raw = {
    citations: [
      {
        passageId: docs[0].pages[0].id,
        quote: "Submit the signed form. Renewal is not automatic.",
      },
    ],
  };
  expect(
    (splitExactCitations(raw, docs) as typeof raw).citations.map(
      (c) => c.quote,
    ),
  ).toEqual(["Submit the signed form.", "Renewal is not automatic."]);
});
it("never repairs invented wording or incorrect page references", () => {
  const raw = {
    citations: [
      {
        passageId: "absent",
        quote: "Submit the signed form. Renewal is guaranteed.",
      },
    ],
  };
  expect(splitExactCitations(raw, sampleDocuments)).toEqual(raw);
  const docs = [
    {
      ...sampleDocuments[0],
      pages: [
        {
          ...sampleDocuments[0].pages[0],
          text: "Submit the signed form. Renewal is not automatic.",
        },
      ],
    },
  ];
  raw.citations[0].passageId = docs[0].pages[0].id;
  expect(splitExactCitations(raw, docs)).toEqual(raw);
});
it("keeps unresolved review tasks visible and out of extracted-action coverage", () => {
  const a = structuredClone(sampleAnalysis),
    docs = structuredClone(sampleDocuments);
  const text = "A progress report is recommended but is not mandatory.";
  docs[0].pages[0].text += "\n" + text;
  const out = addSourceReviewTasks(a, docs);
  const task = out.requirements.find((r) => r.origin === "source-review")!;
  expect(task.needsClarification).toBe(true);
  expect(task.deadlineISO).toBeNull();
  expect(task.citations[0].quote).toBe(text);
  expect(reviewPassages(out, docs).find((p) => p.text === text)?.category).toBe(
    "review",
  );
});
