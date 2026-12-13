import { it, expect } from "vitest";
import { sampleAnalysis, sampleDocuments, pair } from "../../shared/sample";
import {
  missingActionClauses,
  documentInstructions,
  incompleteDocumentAnswer,
} from "../../shared/source-review";
import { addSourceReviewTasks } from "../../shared/review-tasks";
it("B03: citing a form rule from a generic upload card does not cover the form action", () => {
  const a = structuredClone(sampleAnalysis);
  const r = a.requirements.find((r) => r.id === "r-submit")!;
  r.title = pair("Submit documents", "दस्तावेज़ जमा करें");
  r.action = pair(
    "Upload transcript and attendance certificate.",
    "अंकतालिका और उपस्थिति प्रमाणपत्र अपलोड करें।",
  );
  expect(
    missingActionClauses(a, sampleDocuments).some((p) =>
      p.text.startsWith("Submit the renewal form"),
    ),
  ).toBe(true);
  expect(
    addSourceReviewTasks(a, sampleDocuments).requirements.some(
      (r) =>
        r.origin === "source-review" &&
        r.citations.some((c) => c.quote.includes("Submit the renewal form")),
    ),
  ).toBe(true);
});
it("B09: same-document medical evidence restatement is covered, but a new qualifier is not", () => {
  expect(
    missingActionClauses(sampleAnalysis, sampleDocuments).some((p) =>
      p.text.startsWith("A medical exception request also requires"),
    ),
  ).toBe(false);
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text +=
    "\nA medical exception request also requires a specialist certificate before 10 January 2027.";
  expect(
    missingActionClauses(sampleAnalysis, docs).some((p) =>
      p.text.includes("specialist"),
    ),
  ).toBe(true);
});
it("B04: broad lists inspect page two as well as page one, unlike unrelated questions", () => {
  const q = "Which documents do I need?";
  expect(
    incompleteDocumentAnswer(
      "Transcript, attendance certificate, medical certificate and written approval.",
      q,
      sampleDocuments,
    ),
  ).toBe(true);
  expect(
    incompleteDocumentAnswer(
      "Renewal form, transcript, attendance certificate, and conditional medical certificate and written approval.",
      q,
      sampleDocuments,
    ),
  ).toBe(false);
  expect(
    documentInstructions(q, sampleDocuments).some(
      (c) => c.passageId === "udaya-p2" && c.quote.includes("renewal form"),
    ),
  ).toBe(true);
  expect(documentInstructions("When is payment?", sampleDocuments)).toEqual([]);
});
it("B11: required normal attendance and conditional medical request remain distinct", () => {
  expect(
    sampleAnalysis.requirements.find((r) => r.id === "r-attendance")
      ?.obligation,
  ).toBe("required");
  expect(
    sampleAnalysis.requirements.find((r) => r.id === "r-medical")?.obligation,
  ).toBe("conditional");
});

it("B03/B09 saved judge counterexample: missing form flagged, medical restatement deduplicated", async () => {
  const { readFile } = await import("node:fs/promises");
  const packet = JSON.parse(
    await readFile(
      "evaluation/manual-style-audit/live-plan-evidence.json",
      "utf8",
    ),
  );
  const a = structuredClone(sampleAnalysis);
  a.requirements = packet.requirements;
  const docs = structuredClone(sampleDocuments);
  for (let i = 0; i < 2; i++)
    docs[0].pages[i].id = packet.requirements
      .flatMap((r: any) => r.citations)
      .find((c: any) => c.passageId.endsWith(`-p${i + 1}`)).passageId;
  const gaps = missingActionClauses(a, docs);
  expect(gaps.some((p) => p.text.startsWith("Submit the renewal form"))).toBe(
    true,
  );
  expect(
    gaps.some((p) =>
      p.text.startsWith("A medical exception request also requires"),
    ),
  ).toBe(false);
});

it("B03/B05: revised sets retain coverage but never turn superseded section 5 into a stale review action", async () => {
  const { updateDocument, updateText, ref } =
    await import("../../shared/sample");
  const a = structuredClone(sampleAnalysis);
  const r = a.requirements.find((r) => r.id === "r-submit")!;
  r.citations = [
    { passageId: "update-p1", quote: updateText.split("\n\n")[2] },
  ];
  r.action = pair(
    "Submit the renewal form and required documents by 22 January 2027.",
    "22 January 2027 तक नवीनीकरण फॉर्म जमा करें।",
  );
  r.deadlineText = "22 January 2027";
  r.deadlineISO = "2027-01-22";
  const docs = [...sampleDocuments, updateDocument];
  expect(
    missingActionClauses(a, docs).some((p) =>
      p.text.includes("15 January 2027"),
    ),
  ).toBe(false);
  expect(
    documentInstructions("Which documents do I need?", docs).some((c) =>
      c.quote.includes("15 January 2027"),
    ),
  ).toBe(false);
  expect(
    documentInstructions("Which documents do I need?", docs).some((c) =>
      c.quote.includes("22 January 2027"),
    ),
  ).toBe(true);
  a.requirements = a.requirements.filter((r) => r.id !== "r-medical");
  expect(
    missingActionClauses(a, docs).some((p) =>
      p.text.startsWith("A medical exception request"),
    ),
  ).toBe(true);
});

it("B05: short model references round-trip without modifying source text or accepting unknown IDs", async () => {
  const { modelSources } = await import("../../shared/model-sources");
  const { updateDocument } = await import("../../shared/sample");
  const refs = modelSources([updateDocument], sampleDocuments);
  expect(refs.previous[0].pages[0].id).toBe("p1");
  expect(refs.documents[0].pages[0].id).toBe("p3");
  expect(refs.documents[0].pages[0].text).toBe(updateDocument.pages[0].text);
  expect(
    refs.fromModel({
      citations: [{ passageId: "p3", quote: "unchanged source text" }],
    }),
  ).toEqual({
    citations: [{ passageId: "update-p1", quote: "unchanged source text" }],
  });
  expect(
    refs.toModel([{ passageId: "update-p1", quote: "unchanged" }]),
  ).toEqual([{ passageId: "p3", quote: "unchanged" }]);
  expect(refs.fromModel({ passageId: "absent" })).toEqual({
    passageId: "absent",
  });
});

it("captured repayment failure: IF/THEN is not an ALL group, while its conditional action is valid", async () => {
  const { readFile } = await import("node:fs/promises");
  const { validateAnalysis } = await import("../../shared/grounding");
  const task = JSON.parse(
    await readFile(
      "evaluation/senior-fixes/repayment-invalid-logic.json",
      "utf8",
    ),
  );
  const remap = (v: any): any =>
    Array.isArray(v)
      ? v.map(remap)
      : v && typeof v === "object"
        ? Object.fromEntries(
            Object.entries(v).map(([k, x]) => [
              k,
              k === "passageId" ? "udaya-p1" : remap(x),
            ]),
          )
        : v;
  const r = remap(task),
    docs = structuredClone(sampleDocuments),
    a = structuredClone(sampleAnalysis);
  const quote =
    "If a student withdraws before 30 June 2027, the student must repay INR 12,000 within 21 days of written notice.";
  docs[0].pages[0].text += "\n" + quote;
  a.requirements.push(r);
  expect(() => validateAnalysis(structuredClone(a), docs)).toThrow(
    "AND conditions",
  );
  r.logic = [];
  const validated = validateAnalysis(a, docs).requirements.find(
    (x) => x.id === r.id,
  )!;
  expect(validated.obligation).toBe("conditional");
  expect(validated.condition?.en).toContain("30 June 2027");
  expect(validated.deadlineISO).toBeNull();
  expect(validated.deadlineText).toMatch(/21 days.*written notice/i);
});
