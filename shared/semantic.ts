import { asciiDigits } from "./evidence";
import type { Bilingual, Citation } from "./schema";

// Narrow contradiction checks, not a general entailment or translation judge.
const clean = (s: string) =>
  asciiDigits(s)
    .toLowerCase()
    .replace(/कम\s+से\s+कम\s+(\d+(?:\.\d+)?)/g, "at least $1")
    .replace(/अधिकतम\s+(\d+(?:\.\d+)?)/g, "at most $1")
    .replace(/(\d+(?:\.\d+)?)\s*(?:प्रतिशत|%)?\s*से\s*कम/g, "below $1")
    .replace(/(\d+(?:\.\d+)?)\s*(?:प्रतिशत|%)?\s*से\s*अधिक/g, "above $1");
export function numericConditions(text: string) {
  return [
    ...clean(text).matchAll(
      /\b(at least|at most|below|above|less than|more than)\s+(\d+(?:\.\d+)?)/g,
    ),
  ].map((m) => ({ operator: m[1], value: m[2] }));
}
export function checkMeaning(text: string, refs: Citation[]) {
  const source = clean(refs.map((c) => c.quote).join(" "));
  const claim = clean(text);
  for (const b of numericConditions(claim)) {
    const relevant = numericConditions(source).filter(
      (s) => s.value === b.value,
    );
    const opposite: Record<string, string[]> = {
      "at least": ["below", "less than"],
      "at most": ["above", "more than"],
      below: ["at least", "above", "more than"],
      "less than": ["at least", "above", "more than"],
      above: ["at most", "below", "less than"],
      "more than": ["at most", "below", "less than"],
    };
    if (
      relevant.length &&
      relevant.every((s) => opposite[b.operator].includes(s.operator))
    )
      throw new Error("A condition contradicts its quoted numeric bound.");
  }
  const negativeAmount = /\b(?:not|never)\s+(?:inr\s*|rs\.?\s*|₹\s*)?\d[\d,.]*/;
  if (negativeAmount.test(claim) && !negativeAmount.test(source))
    throw new Error(
      "A negated numerical claim is not supported by its quotation.",
    );
  if (
    /\b(?:renewal|approval|exception) (?:is|will be) (?:automatic|guaranteed)\b/.test(
      claim,
    ) &&
    /not automatic|not guarantee|no guarantee/.test(source)
  )
    throw new Error("An approval claim contradicts the quoted limitation.");
}
const stop = new Set(
  "a an the and or of for from to with by in on at least most below above than percent percentage submit provide attach request maintain have must required requirement condition either both all only this these your you be is are as before after obtain check meet minimum maximum".split(
    " ",
  ),
);
function words(text: string) {
  return [
    ...new Set(
      clean(text)
        .replace(/academic record/g, "transcript")
        .replace(/enrolment/g, "enrollment")
        .match(/[a-z]+|\d+(?:\.\d+)?/g) ?? [],
    ),
  ]
    .filter((w) => !stop.has(w))
    .map((w) => w.replace(/(?:ing|ed|s)$/, ""));
}
export function checkLogicItem(item: Bilingual, refs: Citation[]) {
  checkMeaning(`${item.en} ${item.hi}`, refs);
  const sourceText = refs.map((c) => c.quote).join(" ");
  const hindiSource =
    (sourceText.match(/[\u0900-\u097f]/g)?.length ?? 0) >
    (sourceText.match(/[a-z]/gi)?.length ?? 0);
  const hindiWords = (text: string) =>
    [
      ...new Set(
        clean(text)
          .replace(/प्रमाणपत्र/g, "प्रमाण पत्र")
          .replace(/स्वीकृति|अनुमति/g, "अनुमोदन")
          .match(/[\u0900-\u097f]+|\d+(?:\.\d+)?/g) ?? [],
      ),
    ].filter(
      (w) =>
        w.length >= 3 &&
        !["करें", "करना", "चाहिए", "और", "सभी", "में", "से", "कम", "लिए"].includes(
          w,
        ),
    );
  const claim = hindiSource ? hindiWords(item.hi) : words(item.en);
  const source = new Set(
    hindiSource ? hindiWords(sourceText) : words(sourceText),
  );
  if (
    claim.length &&
    claim.filter((w) => source.has(w)).length / claim.length < 0.55
  )
    throw new Error("A logic item needs its own supporting source wording.");
  // Protect named proof types even where generic words such as 'form' overlap.
  for (const name of [
    "passport",
    "bank statement",
    "medical certificate",
    "transcript",
    "attendance certificate",
    "written approval",
  ]) {
    const translations: Record<string, RegExp> = {
      passport: /पासपोर्ट/,
      "bank statement": /बैंक.{0,8}(?:स्टेटमेंट|विवरण)/,
      "medical certificate":
        /चिकित्सा.{0,5}प्रमाण.?पत्र|मेडिकल.{0,5}(?:प्रमाण.?पत्र|सर्टिफिकेट)/,
      transcript: /अंक.?तालिका|ट्रांसक्रिप्ट/,
      "attendance certificate": /उपस्थिति.{0,5}प्रमाण.?पत्र/,
      "written approval": /लिखित.{0,5}(?:अनुमोदन|स्वीकृति|अनुमति)/,
    };
    if (
      clean(item.en).includes(name) &&
      !(hindiSource
        ? translations[name].test(sourceText)
        : clean(sourceText).includes(name))
    )
      throw new Error("A required document is absent from its item evidence.");
  }
}
