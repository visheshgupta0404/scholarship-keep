import { it, expect } from "vitest";
import {
  checkCitations,
  checkDocuments,
  validateComparison,
  validateAnalysis,
} from "../../shared/grounding";
import { checkNumbers } from "../../shared/evidence";
import {
  sampleDocuments,
  sampleAnalysis,
  pair,
  updateDocument,
} from "../../shared/sample";
it("rejects duplicate fact and warning IDs rather than rendering ambiguous cards", () => {
  const a = structuredClone(sampleAnalysis);
  a.facts[1].id = a.facts[0].id;
  expect(() => validateAnalysis(a, sampleDocuments)).toThrow("duplicate facts");
  const b = structuredClone(sampleAnalysis);
  b.concerns[1].id = b.concerns[0].id;
  expect(() => validateAnalysis(b, sampleDocuments)).toThrow(
    "duplicate concerns",
  );
});
it("rejects normalized empty quotations, not just unmatched quotations", () => {
  expect(() =>
    checkCitations(
      [{ passageId: "udaya-p1", quote: "        \n   " }],
      sampleDocuments,
    ),
  ).toThrow();
});
it("rejects duplicate document identifiers even when page identifiers differ", () => {
  const d = structuredClone(sampleDocuments[0]);
  d.pages = d.pages.map((p) => ({ ...p, id: p.id + "-second" }));
  expect(() => checkDocuments([...sampleDocuments, d])).toThrow("identifiers");
});
it("rejects recombined day/month/year claims whose individual numbers exist", () => {
  expect(() =>
    checkNumbers("Submit by 20 January 2027.", [
      {
        passageId: "p",
        quote:
          "Submit by 15 January 2027. Interviews take place on 20 February 2027.",
      },
    ]),
  ).toThrow("date");
  expect(() =>
    checkNumbers("Submit by २० जनवरी २०२७.", [
      {
        passageId: "p",
        quote:
          "Submit by 15 January 2027. Interviews take place on 20 February 2027.",
      },
    ]),
  ).toThrow("date");
});
it("rejects invented comparison numbers and colliding version page IDs", () => {
  const value = {
    applicability: "same-scope" as const,
    explanation: pair("A revised notice.", "नई सूचना।"),
    changes: [
      {
        id: "x",
        type: "changed" as const,
        title: pair("Deadline changed", "तिथि बदली"),
        explanation: pair("Now 29 January 2027.", "अब 29 जनवरी 2027।"),
        before: [
          {
            passageId: "udaya-p2",
            quote:
              "Submit the renewal form and required documents by 15 January 2027",
          },
        ],
        after: [
          {
            passageId: "update-p1",
            quote: "The revised submission deadline is 22 January 2027.",
          },
        ],
        requiresClarification: false,
      },
    ],
  };
  expect(() =>
    validateComparison(value, sampleDocuments, [updateDocument]),
  ).toThrow("numerical");
  const same = structuredClone(sampleDocuments);
  expect(() =>
    validateComparison({ ...value, changes: [] }, sampleDocuments, same),
  ).toThrow("identifiers");
});

it("checks abbreviated and compact dates without treating years as days", () => {
  expect(() =>
    checkNumbers("20Jan2027", [
      { passageId: "p", quote: "15 Jan 2027 and 20 Feb 2027 are stated." },
    ]),
  ).toThrow();
  expect(() =>
    checkNumbers("15 Feb 2027", [
      { passageId: "p", quote: "15 Jan 2027 is stated." },
    ]),
  ).toThrow();
  expect(() =>
    checkNumbers("January 2027", [
      { passageId: "p", quote: "Issued in January 2027." },
    ]),
  ).not.toThrow();
});
it("does not silently swap an ambiguous numeric day/month sequence", () => {
  expect(() =>
    checkNumbers("04/03/2027", [
      {
        passageId: "p",
        quote: "The notice states 03/04/2027 without a locale.",
      },
    ]),
  ).toThrow("date");
  expect(() =>
    checkNumbers("03 / 04 / 2027", [
      {
        passageId: "p",
        quote: "The notice states 03/04/2027 without a locale.",
      },
    ]),
  ).not.toThrow();
});
