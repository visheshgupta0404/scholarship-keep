import { abortable } from "./abortable";
import { ocrQuality } from "../shared/ocr-quality";
import type { SourceDocument } from "../shared/schema";
import { LIMITS } from "../shared/limits";
import { checkDocuments } from "../shared/grounding";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export type LocalFile = { documentId: string; url: string; type: string };
export async function readFiles(
  files: File[],
  onProgress: (value: string) => void,
  signal?: AbortSignal,
  options: { forceOCRPages?: number[] } = {},
): Promise<{ documents: SourceDocument[]; previews: LocalFile[] }> {
  signal?.throwIfAborted();
  if (!files.length || files.length > LIMITS.documents)
    throw new Error("Choose one to three PDF, JPG or PNG files.");
  if (files.reduce((n, f) => n + f.size, 0) > LIMITS.bytes)
    throw new Error("Files exceed the 10 MB combined limit.");
  let ocr:
    | Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>>
    | undefined;
  let scanned = 0,
    totalPages = 0;
  const documents: SourceDocument[] = [];
  const previews: LocalFile[] = [];
  const stopOCR = async () => {
    const worker = ocr;
    ocr = undefined;
    await worker?.terminate();
  };
  const abort = () => {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    void stopOCR().catch(() => {});
  };
  signal?.addEventListener("abort", abort, { once: true });
  async function recognise(image: string | HTMLCanvasElement) {
    scanned++;
    if (scanned > LIMITS.ocrPages)
      throw new Error("Maximum six scanned/photo pages. Choose fewer files.");
    onProgress(`Reading printed text · scanned page ${scanned}…`);
    if (!ocr) {
      const creation = (await import("tesseract.js")).createWorker(
        "eng+hin",
        1,
        {
          logger: (m) => {
            if (m.status === "recognizing text")
              onProgress(
                `Reading scanned page ${scanned} · ${Math.round(m.progress * 100)}%`,
              );
          },
        },
      );
      void creation.then(
        (worker) => {
          if (signal?.aborted) void worker.terminate().catch(() => {});
        },
        () => {},
      );
      ocr = await abortable(creation, signal);
    }
    signal?.throwIfAborted();
    const result = await abortable(
      ocr.recognize(image, {}, { text: true, blocks: true }),
      signal,
    );
    const words = (result.data.blocks ?? []).flatMap((b) =>
      b.paragraphs.flatMap((p) => p.lines.flatMap((l) => l.words)),
    );
    return {
      text: result.data.text,
      quality: ocrQuality(result.data.confidence, words),
    };
  }
  try {
    for (const file of files) {
      signal?.throwIfAborted();
      if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type))
        throw new Error("Supported formats: PDF, JPG and PNG.");
      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      previews.push({ documentId: id, url, type: file.type });
      const pages: SourceDocument["pages"] = [];
      onProgress(`Opening ${file.name}…`);
      if (file.type === "application/pdf") {
        const pdf = await import("pdfjs-dist");
        pdf.GlobalWorkerOptions.workerSrc = pdfWorker;
        const data = new Uint8Array(await file.arrayBuffer());
        if (new TextDecoder().decode(data.slice(0, 5)) !== "%PDF-")
          throw new Error("This file is not a valid PDF.");
        const task = pdf.getDocument({ data, useSystemFonts: true });
        try {
          const doc = await abortable(task.promise, signal);
          totalPages += doc.numPages;
          if (totalPages > LIMITS.pages)
            throw new Error(
              "Maximum 20 pages combined. No pages were silently discarded.",
            );
          for (let number = 1; number <= doc.numPages; number++) {
            signal?.throwIfAborted();
            const page = await abortable(doc.getPage(number), signal);
            const content = await abortable(page.getTextContent(), signal);
            let text = content.items
              .map((item) =>
                "str" in item
                  ? item.str + ("hasEOL" in item && item.hasEOL ? "\n" : " ")
                  : "",
              )
              .join("")
              .trim();
            let method: "text" | "ocr" = "text";
            let quality: SourceDocument["pages"][number]["ocrQuality"];
            const textLength = text.replace(/\s/g, "").length;
            const ops =
              textLength < 450
                ? await abortable(page.getOperatorList(), signal)
                : null;
            const mixed = !!ops?.fnArray.some((op) =>
              [
                pdf.OPS.paintImageXObject,
                pdf.OPS.paintInlineImageXObject,
                pdf.OPS.paintImageMaskXObject,
              ].includes(op),
            );
            if (
              textLength < 30 ||
              mixed ||
              options.forceOCRPages?.includes(number)
            ) {
              const base = page.getViewport({ scale: 1 });
              const scale = Math.min(
                1.65,
                Math.sqrt(4_000_000 / (base.width * base.height)),
              );
              const viewport = page.getViewport({ scale });
              if (scale < 1.65)
                onProgress(
                  "Large page rendered at a bounded resolution. Check small numbers against the original.",
                );
              const canvas = document.createElement("canvas");
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              try {
                await abortable(
                  page.render({ canvas, viewport }).promise,
                  signal,
                );
                const recognised = await recognise(canvas);
                text = recognised.text;
                quality = recognised.quality;
                method = "ocr";
              } finally {
                canvas.width = canvas.height = 0;
              }
            }
            pages.push({
              id: `${id}-p${number}`,
              page: number,
              text,
              method,
              ...(quality ? { ocrQuality: quality } : {}),
            });
            onProgress(`Read ${file.name} · page ${number}/${doc.numPages}`);
          }
        } finally {
          await task.destroy();
        }
      } else {
        totalPages++;
        const recognised = await recognise(url);
        pages.push({
          id: `${id}-p1`,
          page: 1,
          text: recognised.text,
          method: "ocr",
          ocrQuality: recognised.quality,
        });
      }
      documents.push({ id, name: file.name, role: "policy", pages });
    }
    checkDocuments(documents);
    signal?.throwIfAborted();
    return { documents, previews };
  } catch (error) {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    throw error;
  } finally {
    signal?.removeEventListener("abort", abort);
    await stopOCR();
  }
}
