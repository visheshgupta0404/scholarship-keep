import { useEffect, useRef, useState } from "react";
import workerURL from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { PDFDocumentLoadingTask, RenderTask } from "pdfjs-dist";
export function PDFPage({
  url,
  pageNumber,
}: {
  url: string;
  pageNumber: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState("Rendering the original page…");
  useEffect(() => {
    let active = true;
    let task: PDFDocumentLoadingTask | undefined;
    let render: RenderTask | undefined;
    async function load() {
      try {
        const pdf = await import("pdfjs-dist");
        if (!active) return;
        pdf.GlobalWorkerOptions.workerSrc = workerURL;
        task = pdf.getDocument({ url, useSystemFonts: true });
        const document = await task.promise;
        if (!active) return;
        const page = await document.getPage(pageNumber);
        if (!active || !canvas.current) return;
        const base = page.getViewport({ scale: 1 });
        const width = Math.min(
          520,
          canvas.current.parentElement?.clientWidth || 520,
        );
        const viewport = page.getViewport({
          scale: (width / base.width) * 1.5,
        });
        canvas.current.width = viewport.width;
        canvas.current.height = viewport.height;
        render = page.render({ canvas: canvas.current, viewport });
        await render.promise;
        if (active) setStatus("");
      } catch {
        if (active)
          setStatus(
            "Original page preview is unavailable. Read the full extracted text below.",
          );
      }
    }
    void load();
    return () => {
      active = false;
      render?.cancel();
      if (task) void task.destroy().catch(() => {});
    };
  }, [url, pageNumber]);
  return (
    <div className="pdf-page">
      {status ? (
        <p className="small muted" role="status">
          {status}
        </p>
      ) : null}
      <canvas ref={canvas} aria-label={`Original PDF page ${pageNumber}`} />
    </div>
  );
}
