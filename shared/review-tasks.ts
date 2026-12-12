import type { Analysis, SourceDocument } from "./schema";
import { missingActionClauses } from "./source-review";
export function addSourceReviewTasks(a: Analysis, docs: SourceDocument[]) {
  const gaps = missingActionClauses(a, docs);
  const room = 30 - a.requirements.length;
  for (const [i, p] of gaps.slice(0, room).entries()) {
    let id = `source-review-${p.key}`;
    while (a.requirements.some((r) => r.id === id)) id += "-review";
    a.requirements.push({
      id,
      origin: "source-review",
      title: {
        en: "Unresolved source clause — review required",
        hi: "स्रोत का अनसुलझा खंड — समीक्षा ज़रूरी",
      },
      explanation: {
        en: "The model did not reliably turn this clause into a checklist action after repair. Read the original wording below; this review task is not a completed interpretation.",
        hi: "सुधार के बाद भी मॉडल इस खंड से भरोसेमंद कदम नहीं निकाल सका। नीचे मूल शब्द पढ़ें; यह समीक्षा का काम है, पूरी व्याख्या नहीं।",
      },
      action: {
        en: "Review this clause with the scholarship office before relying on the plan.",
        hi: "योजना पर भरोसा करने से पहले छात्रवृत्ति कार्यालय से इस खंड की पुष्टि करें।",
      },
      evidence: null,
      condition: null,
      obligation: "recommended",
      deadlineText: null,
      deadlineISO: null,
      consequence: null,
      needsClarification: true,
      citations: [{ ...p.citation, quote: p.citation.quote.slice(0, 1800) }],
    });
  }
  if (gaps.length && a.missing.length < 15)
    a.missing.push({
      en: "Some source clauses remain unresolved. Source-review tasks preserve the original wording; they do not certify completeness.",
      hi: "कुछ स्रोत खंड अनसुलझे हैं। समीक्षा के काम मूल शब्द सुरक्षित रखते हैं; वे पूर्णता का प्रमाण नहीं हैं।",
    });
  return a;
}
