import { useUI } from "../ui-language";
import { ArrowUpRight } from "lucide-react";
import type { Citation, SourceDocument } from "../../shared/schema";
export function Evidence({
  refs,
  documents,
  onOpen,
}: {
  refs: Citation[];
  documents: SourceDocument[];
  onOpen: (c: Citation) => void;
}) {
  const ui = useUI();
  return (
    <div className="evidence-links">
      {refs.map((c, i) => {
        const d = documents.find((d) =>
          d.pages.some((p) => p.id === c.passageId),
        );
        const p = d?.pages.find((p) => p.id === c.passageId);
        return (
          <button
            key={`${c.passageId}-${i}`}
            className="evidence-link"
            title={d?.name}
            onClick={() => onOpen(c)}
          >
            {ui("Source · p.")} {p?.page ?? "?"}
            <ArrowUpRight size={13} />
          </button>
        );
      })}
    </div>
  );
}
