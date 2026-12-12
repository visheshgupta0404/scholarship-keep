import { numericConditions } from "./semantic";
import type { Analysis, Language, SourceDocument, TaskStatus } from "./schema";
import { reviewPassages, type ReviewCategory } from "./source-review";
import { inspectScopes } from "./scope";
export function evidencePacket(
  analysis: Analysis,
  documents: SourceDocument[],
  language: Language,
  statuses: Record<string, TaskStatus>,
  labels: Record<string, ReviewCategory>,
) {
  return {
    format: "scholarship-keep-evidence-v1",
    createdAt: new Date().toISOString(),
    language,
    notice:
      "Contains source quotations and interpreted text. Not an official certificate, approval or completeness guarantee. Keep private if content is sensitive. Original binary files and whole-page transcriptions are not included.",
    scope: inspectScopes(documents),
    documents: documents.map((d) => ({
      id: d.id,
      name: d.name,
      role: d.role,
      pages: d.pages.map((p) => ({ id: p.id, page: p.page, method: p.method })),
    })),
    requirements: analysis.requirements.map((r) => ({
      ...r,
      personalStatus: statuses[r.id] ?? "todo",
      numericConditions: numericConditions(r.condition?.en ?? ""),
    })),
    summary: analysis.summary,
    facts: analysis.facts,
    warnings: analysis.concerns,
    questionsForOffice: analysis.missing,
    unresolvedClauses: reviewPassages(analysis, documents)
      .filter((p) => (labels[p.key] ?? p.category) === "review")
      .map((p) => ({ id: p.key, citation: p.citation, reason: p.reason })),
    readerClassifications: labels,
  };
}
