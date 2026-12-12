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
  ["january", "जनवरी"],
  ["february", "फ़रवरी", "फरवरी"],
  ["march", "मार्च"],
  ["april", "अप्रैल"],
  ["may", "मई"],
  ["june", "जून"],
  ["july", "जुलाई"],
  ["august", "अगस्त"],
  ["september", "सितंबर", "सितम्बर"],
  ["october", "अक्टूबर"],
  ["november", "नवंबर", "नवम्बर"],
  ["december", "दिसंबर", "दिसम्बर"],
];
export function checkNumbers(text: string, citations: Citation[]) {
  const source = citations
    .map((c) => asciiDigits(c.quote).toLowerCase())
    .join(" ");
  const numbers = new Set(numericTokens(source));
  if (numericTokens(text).some((n) => !numbers.has(n)))
    throw new Error(
      "A numerical claim was not supported by its own quoted evidence. Please retry.",
    );
  const claim = asciiDigits(text).toLowerCase();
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
