import { expect, it } from "vitest";
import { checkNumbers } from "../../shared/evidence";
const ref = (quote: string) => [{ passageId: "p", quote }];
it("matches full numeric tokens, Hindi digits and grouped amounts", () => {
  expect(() =>
    checkNumbers("INR 40000; ७.५", ref("INR 40,000; CGPA 7.5")),
  ).not.toThrow();
  expect(() => checkNumbers("80", ref("180"))).toThrow("numerical");
  expect(() => checkNumbers("90,000", ref("40,000"))).toThrow("numerical");
});
it("rejects a wrong month even when day and year match", () => {
  expect(() =>
    checkNumbers("15 February 2027", ref("15 January 2027")),
  ).toThrow("month");
  expect(() =>
    checkNumbers("१५ जनवरी २०२७", ref("15 January 2027")),
  ).not.toThrow();
});

it("does not treat the modal verb may as a date", () => {
  expect(() =>
    checkNumbers(
      "You may submit either certificate.",
      ref("Submit one certificate."),
    ),
  ).not.toThrow();
  expect(() =>
    checkNumbers("Submit by May 2027.", ref("Submit by January 2027.")),
  ).toThrow("month");
});

it("preserves ambiguous comma decimals and accepts equivalent explicit decimals", () => {
  expect(() => checkNumbers("75", ref("7,5"))).toThrow("numerical");
  expect(() => checkNumbers("7.50", ref("7.5"))).not.toThrow();
});
