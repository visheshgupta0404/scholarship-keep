import { useUI } from "../ui-language";
import { useEffect, useRef } from "react";
import { X, FileText, Check } from "lucide-react";
import type { Citation, SourceDocument } from "../../shared/schema";
import type { LocalFile } from "../documents";
import { PDFPage } from "./PDFPage";
export function SourceDrawer({
  citation,
  documents,
  previews,
  onClose,
}: {
  citation: Citation;
  documents: SourceDocument[];
  previews: LocalFile[];
  onClose: () => void;
}) {
  const ui = useUI();
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const element = dialog.current;
    element?.showModal();
    return () => {
      element?.close();
      if (previous?.isConnected) previous.focus();
    };
  }, []);
  const doc = documents.find((d) =>
    d.pages.some((p) => p.id === citation.passageId),
  );
  const page = doc?.pages.find((p) => p.id === citation.passageId);
  const preview = previews.find((p) => p.documentId === doc?.id);
  return (
    <dialog
      ref={dialog}
      className="source-dialog"
      onCancel={onClose}
      aria-labelledby="source-title"
    >
      <div className="drawer-head">
        <span className="eyebrow">
          <FileText size={15} />
          {ui("SOURCE EVIDENCE")}
        </span>
        <button
          className="icon-button"
          aria-label={ui("Close source")}
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      <h2 id="source-title">{doc?.name ?? "Source document"}</h2>
      <p className="muted">
        {ui("Page")} {page?.page} ·{" "}
        {page?.method === "ocr"
          ? ui("OCR transcript — check the original image")
          : ui("Text excerpt")}
      </p>
      <div className="source-match">
        <Check size={15} />
        {ui("Quotation matched to supplied text")}
      </div>
      <blockquote>{citation.quote}</blockquote>
      <p className="small muted">
        {ui(
          "A matching quotation does not guarantee the interpretation is correct. Check the context below.",
        )}
      </p>
      {preview ? (
        preview.type === "application/pdf" ? (
          <PDFPage url={preview.url} pageNumber={page?.page ?? 1} />
        ) : (
          <img
            src={preview.url}
            alt={`Original page ${page?.page}`}
            className="source-image"
          />
        )
      ) : null}
      <details open={!preview}>
        <summary>{ui("Read the full page text")}</summary>
        <pre className="page-text">{page?.text}</pre>
      </details>
      <button className="button secondary full" onClick={onClose}>
        {ui("Back to my plan")}
      </button>
    </dialog>
  );
}
