import type { Citation, SourceDocument } from "./schema";
import { asciiDigits } from "./evidence";
export function detectScope(doc: SourceDocument) {
  const first = doc.pages[0];
  const text = asciiDigits(doc.pages.map((p) => p.text).join("\n"));
  const heading = first?.text
    .split("\n")
    .slice(0, 5)
    .map((s) => s.trim())
    .find(
      (s) =>
        /scholarship|grant|छात्रवृत्ति/i.test(s) &&
        !/^this |^the |^submit |^renewal requires/i.test(s),
    );
  const name =
    heading
      ?.match(/^(.{2,90}?(?:scholarship|grant|छात्रवृत्ति))(?:\s|$|[—–:-])/i)?.[1]
      ?.trim() ?? null;
  const cycles = [
    ...text.matchAll(
      /(?:academic\s+(?:year|cycle)|शैक्षणिक\s+वर्ष)\s*[:|–-]?\s*(20\d{2})\s*[-–/]\s*(\d{4}|\d{2})/gi,
    ),
  ].map((m) => `${m[1]}-${m[2].length === 2 ? m[1].slice(0, 2) + m[2] : m[2]}`);
  const issue =
    text.match(
      /(?:issued|issue date|जारी)\s*[:|–-]?\s*(\d{1,2}\s+[A-Za-z]+\s+20\d{2}|20\d{2}-\d{2}-\d{2})/i,
    )?.[1] ?? null;
  const unique = [...new Set(cycles)];
  const evidence: Citation[] = [];
  if (name && first && heading)
    evidence.push({ passageId: first.id, quote: heading });
  for (const p of doc.pages) {
    const match = p.text.match(
      /(?:academic\s+(?:year|cycle)|शैक्षणिक\s+वर्ष)\s*[:|–-]?\s*20[0-9०-९]{2}\s*[-–/]\s*[0-9०-९]{2,4}/i,
    );
    if (match) {
      evidence.push({ passageId: p.id, quote: match[0] });
      break;
    }
  }
  return {
    id: doc.id,
    name,
    cycle: unique.length === 1 ? unique[0] : null,
    cycles: unique,
    issueDate: issue,
    role: doc.role,
    evidence,
  };
}
export function inspectScopes(documents: SourceDocument[]) {
  const scopes = documents.map(detectScope);
  const names = new Set(
    scopes.flatMap((s) =>
      s.name ? [s.name.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "")] : [],
    ),
  );
  const cycles = new Set(scopes.flatMap((s) => s.cycles));
  const status =
    names.size > 1 || cycles.size > 1
      ? "different"
      : scopes.some((s) => !s.name || !s.cycle)
        ? "uncertain"
        : "same";
  return { scopes, status: status as "same" | "different" | "uncertain" };
}
export function checkScopeForAnalysis(
  documents: SourceDocument[],
  acknowledged = false,
) {
  const { status } = inspectScopes(documents);
  if (status === "different")
    throw new Error(
      "These documents identify different scholarships or academic cycles. Analyse them separately; no instructions were merged.",
    );
  if (documents.length > 1 && status === "uncertain" && !acknowledged)
    throw new Error(
      "Document scope is uncertain. Review scholarship identity and academic cycle before combining these documents.",
    );
}
