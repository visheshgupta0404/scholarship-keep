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
it("never repairs invented wording merely because a page reference is wrong", () => {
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

it("B05: relinks only uniquely exact quotations, including independently exact cross-page sentences", () => {
  const raw = {
    citations: [
      {
        passageId: "wrong",
        quote:
          "Submit the renewal form and required documents by 15 January 2027 through the institution's scholarship portal.",
      },
    ],
  };
  expect(
    (splitExactCitations(raw, sampleDocuments) as typeof raw).citations[0]
      .passageId,
  ).toBe("udaya-p2");
  const duplicate = structuredClone(sampleDocuments);
  duplicate.push({
    ...structuredClone(sampleDocuments[0]),
    id: "duplicate",
    pages: sampleDocuments[0].pages.map((p) => ({
      ...p,
      id: "duplicate-" + p.id,
    })),
  });
  expect(splitExactCitations(raw, duplicate)).toEqual(raw);
  const combined = {
    citations: [
      {
        passageId: "wrong",
        quote:
          "Attach the preceding year's transcript AND an attendance certificate signed by the department. Submitting a complete application does not guarantee renewal.",
      },
    ],
  };
  expect(
    (
      splitExactCitations(combined, sampleDocuments) as typeof combined
    ).citations.map((c) => c.passageId),
  ).toEqual(["udaya-p1", "udaya-p2"]);
});

it("B05: typography-only quote recovery returns literal source wording and never repairs missing negation", () => {
  const source =
    "Attach the preceding year's transcript AND an attendance certificate signed by the department.";
  const raw = {
    citations: [
      {
        passageId: "wrong",
        quote:
          "Attach the preceding year’s transcript and an attendance certificate signed by the department.",
      },
    ],
  };
  expect(
    (splitExactCitations(raw, sampleDocuments) as typeof raw).citations[0],
  ).toEqual({ passageId: "udaya-p1", quote: source });
  const fabricated = {
    citations: [
      {
        passageId: "udaya-p2",
        quote: "Submitting a complete application does guarantee renewal.",
      },
    ],
  };
  expect(splitExactCitations(fabricated, sampleDocuments)).toEqual(fabricated);
});
