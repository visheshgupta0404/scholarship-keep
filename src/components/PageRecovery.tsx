import { useUI } from "../ui-language";
import { useEffect, useRef, useState } from "react";
import type { SourceDocument } from "../../shared/schema";
import type { LocalFile } from "../documents";

export function PageRecovery({
  page,
  preview,
  onReplace,
  onError,
}: {
  page: SourceDocument["pages"][number];
  preview?: LocalFile;
  onReplace: (page: SourceDocument["pages"][number]) => void;
  onError: (message: string) => void;
}) {
  const ui = useUI();
  const [status, setStatus] = useState("");
  const active = useRef<AbortController | null>(null);
  useEffect(
    () => () => {
      active.current?.abort();
    },
    [page.text, preview?.url],
  );
  if (!preview || preview.type !== "application/pdf") return null;
  async function recover() {
    if (!preview || active.current) return;
    const request = new AbortController();
    active.current = request;
    setStatus("Reading the page image locally…");
    onError("");
    let urls: LocalFile[] = [];
    try {
      const blob = await (
        await fetch(preview.url, { signal: request.signal })
      ).blob();
      const { readFiles } = await import("../documents");
      request.signal.throwIfAborted();
      const result = await readFiles(
        [new File([blob], "page-recovery.pdf", { type: "application/pdf" })],
        (message) => {
          if (!request.signal.aborted) setStatus(message);
        },
        request.signal,
        { forceOCRPages: [page.page] },
      );
      urls = result.previews;
      request.signal.throwIfAborted();
      const replacement = result.documents[0].pages.find(
        (p) => p.page === page.page,
      );
      if (!replacement) throw new Error("Could not read the selected page.");
      onReplace({ ...replacement, id: page.id });
    } catch (e) {
      if (!request.signal.aborted)
        onError(
          e instanceof Error
            ? e.message
            : "Page reading failed; the previous text is preserved.",
        );
    } finally {
      urls.forEach((p) => URL.revokeObjectURL(p.url));
      if (active.current === request) {
        active.current = null;
        setStatus("");
      }
    }
  }
  return (
    <div className="page-recovery">
      <p className="small muted">
        {ui(
          "Text missing or out of order? Reading the page image replaces this transcription and invalidates the old analysis. Review the new text and small numbers before continuing. Very large pages use a bounded image resolution.",
        )}
      </p>
      <button
        className="text-button"
        disabled={!!status}
        onClick={() => void recover()}
      >
        {ui("Read page")} {page.page} {ui("image instead")}
      </button>
      {status ? (
        <>
          <p role="status">{status}</p>
          <button
            className="text-button"
            onClick={() => {
              active.current?.abort();
              active.current = null;
              setStatus("");
            }}
          >
            {ui("Cancel page reading")}
          </button>
        </>
      ) : null}
    </div>
  );
}
