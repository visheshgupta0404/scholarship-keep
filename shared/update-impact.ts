import type { Analysis, Comparison, TaskStatus } from "./schema";
const normalise = (s: string) =>
  s.normalize("NFKC").replace(/\s+/g, " ").trim();
export function checklistImpact(
  analysis: Analysis,
  comparison: Comparison,
  statuses: Record<string, TaskStatus>,
) {
  return analysis.requirements.map((task) => {
    const changes = comparison.changes.filter(
      (change) =>
        change.type !== "unchanged" &&
        change.before.some((before) =>
          task.citations.some(
            (ref) =>
              ref.passageId === before.passageId &&
              (normalise(ref.quote).includes(normalise(before.quote)) ||
                normalise(before.quote).includes(normalise(ref.quote))),
          ),
        ),
    );
    return {
      task,
      previousStatus: statuses[task.id] ?? "todo",
      changes,
      reviewAgain: changes.length > 0,
      uncertain:
        comparison.applicability !== "same-scope" ||
        changes.some((c) => c.requiresClarification),
    };
  });
}
