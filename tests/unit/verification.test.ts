import { it, expect } from "vitest";
import { reviewAnswer } from "../../shared/verification";
import { validateAnswer } from "../../shared/grounding";
import { pair, sampleDocuments, ref } from "../../shared/sample";
const answer = {
  status: "answered" as const,
  text: pair("The award is INR 40,000.", "पुरस्कार INR 40,000 है।"),
  citations: ref("coverage"),
};
it("rejects an invented chat threshold despite a matching quote", () =>
  expect(() =>
    validateAnswer(
      { ...answer, text: pair("INR 90,000", "INR 90,000") },
      sampleDocuments,
    ),
  ).toThrow("numerical"));
it("checks every claim against its own references", () =>
  expect(() =>
    validateAnswer(
      {
        ...answer,
        claims: [
          { text: pair("75 percent", "75 प्रतिशत"), citations: ref("coverage") },
        ],
      },
      sampleDocuments,
    ),
  ).toThrow("numerical"));
it("accepts only complete supported verifier verdicts", async () => {
  const result = await reviewAnswer(answer, sampleDocuments, async () => ({
    verdict: "supported",
    checkedClaims: 1,
    citations: ref("coverage"),
    reason: pair("Supported", "समर्थित"),
  }));
  expect(result.verification).toBe("reviewed");
});
it.each(["unsupported", "uncertain", "malformed", "quota", "timeout"])(
  "fails closed for %s",
  async (mode) => {
    let calls = 0;
    const result = await reviewAnswer(answer, sampleDocuments, async () => {
      calls++;
      if (mode === "quota" || mode === "timeout") throw Error(mode);
      return mode === "malformed"
        ? {}
        : {
            verdict: mode,
            checkedClaims: 1,
            citations: ref("coverage"),
            reason: pair("Review", "समीक्षा"),
          };
    });
    expect(calls).toBe(1);
    expect(result.status).toBe("ambiguous");
    expect(result.verification).toBe("needs-review");
    expect(result.text.en).not.toContain("40,000");
  },
);
