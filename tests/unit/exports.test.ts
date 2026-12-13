import { describe, it, expect } from "vitest";
import { calendarText } from "../../src/exports";
import { sampleAnalysis, sampleDocuments } from "../../shared/sample";
describe("calendar exports", () => {
  it("namespaces event IDs by source set and escapes bare carriage returns", () => {
    const second = structuredClone(sampleDocuments);
    second[0].id = "another-scholarship";
    const firstText = calendarText(sampleAnalysis, sampleDocuments, "en"),
      secondText = calendarText(sampleAnalysis, second, "en");
    expect(firstText.match(/UID:([^\r\n]+)/)?.[1]).not.toBe(
      secondText.match(/UID:([^\r\n]+)/)?.[1],
    );
    const a = structuredClone(sampleAnalysis);
    a.requirements.find((r) => r.id === "r-submit")!.action.en =
      "Review\rInjected line";
    expect(calendarText(a, sampleDocuments, "en")).not.toMatch(/\r(?!\n)/);
  });
  it("exports only explicit grounded full dates as full-day events", () => {
    const value = calendarText(
      sampleAnalysis,
      sampleDocuments,
      "en",
      new Date("2026-12-12T00:00:00Z"),
    );
    expect(value.match(/BEGIN:VEVENT/g)).toHaveLength(1);
    expect(value).toContain("DTSTART;VALUE=DATE:20270115");
    expect(value).toContain("DTEND;VALUE=DATE:20270116");
    expect(value).not.toContain("VALARM");
    expect(value).toContain("BEGIN:VCALENDAR");
  });
  it("does not export ambiguous or clarification-needed dates", () => {
    const a = structuredClone(sampleAnalysis);
    a.requirements.find((r) => r.id === "r-submit")!.needsClarification = true;
    expect(calendarText(a, sampleDocuments, "en")).not.toContain(
      "BEGIN:VEVENT",
    );
  });
  it("folds UTF-8 Hindi calendar lines without exceeding 75 bytes", () => {
    const value = calendarText(sampleAnalysis, sampleDocuments, "hi");
    expect(value).toContain("SUMMARY:");
    for (const line of value.split("\r\n"))
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
  });
});
