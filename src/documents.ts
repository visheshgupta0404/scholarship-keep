import { ocrQuality } from "../shared/ocr-quality";
import { LIMITS, type SourceDocument } from "../shared/schema";
import { checkDocuments } from "../shared/grounding";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

export type LocalFile = { documentId: string; url: string; type: string };
export async function readFiles(
  files: File[],
  onProgress: (value: string) => void,
): Promise<{ documents: SourceDocument[]; previews: LocalFile[] }> {
  if (!files.length || files.length > LIMITS.documents)
    throw new Error("Choose one to three PDF, JPG or PNG files.");
  if (files.reduce((n, f) => n + f.size, 0) > LIMITS.bytes)
    throw new Error("Files exceed the 10 MB combined limit.");
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = pdfWorker;
  let ocr:
    | Awaited<ReturnType<(typeof import("tesseract.js"))["createWorker"]>>
    | undefined;
  let scanned = 0,
    totalPages = 0;
  const documents: SourceDocument[] = [];
  const previews: LocalFile[] = [];
  async function recognise(image: string | HTMLCanvasElement) {
    scanned++;
    if (scanned > LIMITS.ocrPages)
      throw new Error("Maximum six scanned/photo pages. Choose fewer files.");
    onProgress(`Reading printed text · scanned page ${scanned}…`);
    ocr ??= await (
      await import("tesseract.js")
    ).createWorker("eng+hin", 1, {
      logger: (m) => {
        if (m.status === "recognizing text")
          onProgress(
            `Reading scanned page ${scanned} · ${Math.round(m.progress * 100)}%`,
          );
      },
    });
    const result = await ocr.recognize(image, {}, { text: true, blocks: true });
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
      if (!["application/pdf", "image/jpeg", "image/png"].includes(file.type))
        throw new Error("Supported formats: PDF, JPG and PNG.");
      const id = crypto.randomUUID();
      const url = URL.createObjectURL(file);
      previews.push({ documentId: id, url, type: file.type });
      const pages: SourceDocument["pages"] = [];
      onProgress(`Opening ${file.name}…`);
      if (file.type === "application/pdf") {
        const data = new Uint8Array(await file.arrayBuffer());
        if (new TextDecoder().decode(data.slice(0, 5)) !== "%PDF-")
          throw new Error("This file is not a valid PDF.");
        const task = pdf.getDocument({ data, useSystemFonts: true });
        const doc = await task.promise;
        try {
          totalPages += doc.numPages;
          if (totalPages > LIMITS.pages)
            throw new Error(
              "Maximum 20 pages combined. No pages were silently discarded.",
            );
          for (let number = 1; number <= doc.numPages; number++) {
            const page = await doc.getPage(number);
            const content = await page.getTextContent();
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
            if (text.replace(/\s/g, "").length < 30) {
              const viewport = page.getViewport({ scale: 1.65 });
              const canvas = document.createElement("canvas");
              canvas.width = viewport.width;
              canvas.height = viewport.height;
              await page.render({ canvas, viewport }).promise;
              const recognised = await recognise(canvas);
              text = recognised.text;
              quality = recognised.quality;
              method = "ocr";
              canvas.width = canvas.height = 0;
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
    return { documents, previews };
  } catch (error) {
    previews.forEach((p) => URL.revokeObjectURL(p.url));
    throw error;
  } finally {
    await ocr?.terminate();
  }
}
