import type { Citation } from "./schema";
export function asciiDigits(text: string) {
  return text
    .normalize("NFKC")
    .replace(/[०-९]/g, (c) => String(c.charCodeAt(0) - 0x966));
}
export function numericTokens(text: string) {
  return (asciiDigits(text).match(/\d+(?:[,.]\d+)*/g) ?? []).map((n) => {
    const grouped =
      /^\d{1,3}(?:,\d{3})+(?:\.\d+)?$|^\d{1,2}(?:,\d{2})*,\d{3}(?:\.\d+)?$/.test(
        n,
      );
    const value = grouped ? n.replace(/,/g, "") : n;
    return value.includes(".")
      ? value.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "")
      : value;
  });
}
const months = [
  ["january", "jan", "जनवरी"],
  ["february", "feb", "फ़रवरी", "फरवरी"],
  ["march", "mar", "मार्च"],
  ["april", "apr", "अप्रैल"],
  ["may", "मई"],
  ["june", "jun", "जून"],
  ["july", "jul", "जुलाई"],
  ["august", "aug", "अगस्त"],
  ["september", "sep", "sept", "सितंबर", "सितम्बर"],
  ["october", "oct", "अक्टूबर"],
  ["november", "nov", "नवंबर", "नवम्बर"],
  ["december", "dec", "दिसंबर", "दिसम्बर"],
];
function dateMentions(text: string) {
  const value = asciiDigits(text).toLowerCase();
  const labels = months.flat().join("|");
  const results: { day: number; month: number; year?: number }[] = [];
  for (const m of value.matchAll(
    new RegExp(
      `(?<![\\d\\p{L}])(\\d{1,2})\\s*(${labels})\\.?(?![\\p{L}])(?:[\\s,]*(20\\d{2}))?`,
      "gu",
    ),
  ))
    results.push({
      day: Number(m[1]),
      month: months.findIndex((v) => v.includes(m[2])) + 1,
      ...(m[3] ? { year: Number(m[3]) } : {}),
    });
  for (const m of value.matchAll(
    new RegExp(
      `(${labels})\\.?\\s*(\\d{1,2})(?!\\d)(?:[\\s,]*(20\\d{2}))?`,
      "gu",
    ),
  ))
    results.push({
      day: Number(m[2]),
      month: months.findIndex((v) => v.includes(m[1])) + 1,
      ...(m[3] ? { year: Number(m[3]) } : {}),
    });
  for (const m of value.matchAll(/\b(20\d{2})-(\d{2})-(\d{2})\b/g))
    results.push({
      year: Number(m[1]),
      month: Number(m[2]),
      day: Number(m[3]),
    });
  return results;
}
export function checkNumbers(text: string, citations: Citation[]) {
  // Numeric date formats have no assumed locale. Preserve the source sequence
  // instead of letting swapped day/month tokens pass the numeric set check.
  const numericDates = (value: string) =>
    asciiDigits(value)
      .replace(/(\d)\s*([/.-])\s*(?=\d)/g, "$1$2")
      .match(/\b\d{1,4}([/.-])\d{1,2}\1\d{2,4}\b/g) ?? [];
  const sourceDates = new Set(citations.flatMap((c) => numericDates(c.quote)));
  if (numericDates(text).some((date) => !sourceDates.has(date)))
    throw new Error(
      "A numeric date was changed from its source format or sequence. Please clarify it instead.",
    );
  const source = citations
    .map((c) => asciiDigits(c.quote).toLowerCase())
    .join(" ");
  const numbers = new Set(numericTokens(source));
  const unsupported = [
    ...new Set(numericTokens(text).filter((n) => !numbers.has(n))),
  ];
  if (unsupported.length)
    throw new Error(
      "A numerical claim was not supported by its own quoted evidence. Unsupported numeric tokens: " +
        unsupported.join(", ") +
        ". Use the literal source value or remove the unsupported assertion.",
    );
  const claim = asciiDigits(text).toLowerCase();
  const dates = citations.flatMap((c) => dateMentions(c.quote));
  if (
    dateMentions(text).some(
      (c) =>
        !dates.some(
          (s) =>
            s.day === c.day &&
            s.month === c.month &&
            (c.year === undefined || s.year === c.year),
        ),
    )
  )
    throw new Error(
      "A date claim recombines a day, month or year not stated together in its evidence. Please retry.",
    );
  for (const variants of months) {
    const mentions = (value: string) =>
      variants.some((m) =>
        new RegExp(
          `(?:^|[^a-z\\u0900-\\u097f])${m}(?=$|[^a-z\\u0900-\\u097f])`,
          "u",
        ).test(value),
      );
    const looksLikeMayDate =
      /\d\s+may\b|\bmay\s+\d|\b(?:in|during|by|until|before|after)\s+may\b/.test(
        claim,
      );
    const monthClaim =
      variants[0] === "may"
        ? looksLikeMayDate || /मई/.test(claim)
        : mentions(claim);
    if (monthClaim && !mentions(source))
      throw new Error(
        "A date month was not supported by its quoted evidence. Please retry.",
      );
  }
}
