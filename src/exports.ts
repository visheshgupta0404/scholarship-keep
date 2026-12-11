import type { Analysis, Language, SourceDocument } from "../shared/schema";
import { parseExplicitDate } from "../shared/grounding";
const escapeICS = (s: string) =>
  s
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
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
      `UID:${escapeICS(r.id)}-${date}@scholarshipkeep.local`,
      `DTSTAMP:${stamp
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z")}`,
      `DTSTART;VALUE=DATE:${date}`,
      `DTEND;VALUE=DATE:${end}`,
      `SUMMARY:${escapeICS(r.title[lang])}`,
      `DESCRIPTION:${escapeICS(`${r.action[lang]}\nDeadline: ${r.deadlineText}. All-day reminder; no cutoff time is inferred.\n${sources}\nBased on the original plan; check any revised notice separately.`)}`,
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
