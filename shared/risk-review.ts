import type { Analysis, SourceDocument } from "./schema";
const normalise = (text: string) =>
  text.normalize("NFKC").replace(/\s+/g, " ").trim();

// Narrow literal rules supplement, rather than replace, AI interpretation.
// Only explicit source language triggers these warnings. No outside policy knowledge.
const rules = [
  {
    id: "excluded-costs",
    match:
      /\b(?:hostel|meals|transport|living expenses|living costs|accommodation|fees|expenses|costs)\b[^.!?]*\bnot (?:covered|reimbursed)\b|\btuition (?:fees )?only\b/i,
    title: {
      en: "Check the award's coverage limits",
      hi: "छात्रवृत्ति की खर्च सीमा देखें",
    },
    explanation: {
      en: "This clause limits which costs the award covers. Check the excluded expenses before budgeting.",
      hi: "यह खंड बताता है कि किन खर्चों की सहायता मिलती है। बजट बनाने से पहले बाहर रखे गए खर्च देखें।",
    },
  },
  {
    id: "late-submission",
    match:
      /\blate (?:applications|submissions)\b[^.!?]*(?:not|reject|extension)/i,
    title: {
      en: "Check the late-submission rule",
      hi: "देर से जमा करने का नियम देखें",
    },
    explanation: {
      en: "This clause restricts late submissions or requires an extension. Do not assume a grace period.",
      hi: "यह खंड देर से जमा करने को सीमित करता है या समय बढ़ाने की अनुमति माँगता है। अतिरिक्त समय अपने आप न मानें।",
    },
  },
  {
    id: "no-guarantee",
    match: /\bdoes not guarantee (?:renewal|approval)\b/i,
    title: {
      en: "An application is not an approval",
      hi: "आवेदन का अर्थ स्वीकृति नहीं है",
    },
    explanation: {
      en: "This clause says submission does not guarantee approval or renewal. Wait for the office's decision.",
      hi: "इस खंड के अनुसार आवेदन देने से स्वीकृति या नवीनीकरण की गारंटी नहीं मिलती। कार्यालय के निर्णय की प्रतीक्षा करें।",
    },
  },
  {
    id: "overlap",
    match: /\bcannot receive\b[^.!?]*\banother tuition scholarship\b/i,
    title: {
      en: "Check overlapping tuition awards",
      hi: "अन्य शिक्षण शुल्क छात्रवृत्तियों की शर्त देखें",
    },
    explanation: {
      en: "This clause restricts receiving another tuition award for the same period. Clarify before accepting overlapping support.",
      hi: "यह खंड उसी अवधि में अन्य शिक्षण शुल्क सहायता लेने को सीमित करता है। दोहरी सहायता स्वीकार करने से पहले पुष्टि करें।",
    },
  },
];

export function addExplicitRiskWarnings(
  analysis: Analysis,
  documents: SourceDocument[],
) {
  // Literal matching cannot decide supersession or revive an obsolete rule.
  if (documents.some((document) => document.role === "update")) return analysis;
  for (const rule of rules) {
    // An existing source-linked warning for the same explicit rule is sufficient.
    if (
      analysis.concerns.some((c) =>
        c.citations.some((ref) => rule.match.test(ref.quote)),
      )
    )
      continue;
    for (const doc of documents) {
      const match = doc.pages
        .flatMap((page) =>
          page.text
            .split(/(?<=[.!?])\s+(?=[A-Z0-9])|\n\s*\n/)
            .map((quote) => ({ page, quote: quote.trim() })),
        )
        .find(
          ({ quote }) =>
            quote.length <= 1800 && rule.match.test(normalise(quote)),
        );
      if (!match || analysis.concerns.length >= 15) continue;
      const id = `source-rule-${rule.id}`;
      analysis.concerns.push({
        id,
        title: rule.title,
        explanation: rule.explanation,
        citations: [{ passageId: match.page.id, quote: match.quote }],
      });
      break;
    }
  }
  return analysis;
}
