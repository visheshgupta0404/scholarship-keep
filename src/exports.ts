import type { Analysis, Language, SourceDocument } from "../shared/schema";
import { parseExplicitDate } from "../shared/grounding";
const escapeICS = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
function fold(line: string) {
  const encoder = new TextEncoder();
  let output = "",
    part = "";
  for (const ch of line) {
    if (encoder.encode(part + ch).length > 73) {
      output += part + "\r\n ";
      part = "";
    }
    part += ch;
  }
  return output + part;
}
// Stable workspace event identity, not a security token. Include source IDs so
// two scholarships with the same generated task ID/date cannot overwrite each other.
function eventID(value: string) {
  let hash = 0xcbf29ce484222325n;
  for (const byte of new TextEncoder().encode(value))
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * 0x100000001b3n);
  return hash.toString(16);
}
export function calendarText(
  a: Analysis,
  documents: SourceDocument[],
  lang: Language,
  stamp = new Date(),
) {
  const rows = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Scholarship Keep//Renewal Plan//EN",
    "CALSCALE:GREGORIAN",
  ];
  for (const r of a.requirements) {
    if (
      !r.deadlineISO ||
      !r.deadlineText ||
      parseExplicitDate(r.deadlineText) !== r.deadlineISO ||
      r.needsClarification
    )
      continue;
    const date = r.deadlineISO.replace(/-/g, "");
    const next = new Date(`${r.deadlineISO}T00:00:00Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    const end = next.toISOString().slice(0, 10).replace(/-/g, "");
    const sources = r.citations
      .map((c) => {
        const d = documents.find((d) =>
          d.pages.some((p) => p.id === c.passageId),
        );
        const page = d?.pages.find((p) => p.id === c.passageId);
        return `${d?.name ?? "Source"}, page ${page?.page}: ${c.quote}`;
      })
      .join("\n");
    rows.push(
      "BEGIN:VEVENT",
      `UID:${eventID(JSON.stringify([documents.map((d) => d.id), r.id, date]))}@scholarshipkeep.local`,
      `DTSTAMP:${stamp
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z")}`,
      `DTSTART;VALUE=DATE:${date}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeICS(r.title[lang])}`,
      `DESCRIPTION:${escapeICS(`${r.action[lang]}\nDeadline: ${r.deadlineText}. All-day reminder; no cutoff time is inferred.\n${sources}\nBased on the current analysed document set; separately compared notices apply only after a reviewed rebuild.`)}`,
      "END:VEVENT",
    );
  }
  rows.push("END:VCALENDAR");
  return rows.map(fold).join("\r\n") + "\r\n";
}
export function downloadFile(content: string, name: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
