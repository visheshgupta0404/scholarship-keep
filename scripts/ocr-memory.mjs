import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
const browser = await chromium.launch();
const root = await browser.newBrowserCDPSession();
const page = await browser.newPage();
const cdp = await page.context().newCDPSession(page);
await cdp.send("HeapProfiler.enable");
async function sample() {
  const { processInfo } = await root.send("SystemInfo.getProcessInfo");
  const ids = processInfo.map((p) => Number(p.id)).filter(Number.isSafeInteger);
  const bytes = Number(
    execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-Command",
        `(Get-Process -Id ${ids.join(",")} -ErrorAction SilentlyContinue | Measure-Object WorkingSet64 -Sum).Sum`,
      ],
      { encoding: "utf8" },
    ).trim(),
  );
  const heap = await cdp.send("Runtime.getHeapUsage");
  return { browserWorkingSetBytes: bytes, pageUsedHeapBytes: heap.usedSize };
}
await page.goto(
  process.env.APP_URL || "https://scholarship-keep.visheshg990.workers.dev/",
);
const baseline = await sample();
const cycles = [];
let pdfRequests = 0;
page.on("request", (r) => {
  if (/\/pdf[-.]|pdf.worker/.test(r.url())) pdfRequests++;
});
for (let i = 0; i < 2; i++) {
  const samples = [];
  let stop = false;
  const polling = (async () => {
    while (!stop) {
      samples.push(await sample());
      await new Promise((r) => setTimeout(r, 250));
    }
  })();
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/printed-notice.png");
  await page
    .getByLabel("Extracted text for page 1")
    .waitFor({ timeout: 150000 });
  stop = true;
  await polling;
  await cdp.send("HeapProfiler.collectGarbage");
  const after = await sample();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: /Clear/ }).first().click();
  await page.waitForTimeout(600);
  await cdp.send("HeapProfiler.collectGarbage");
  cycles.push({
    peakWorkingSetBytes: Math.max(
      ...samples.map((s) => s.browserWorkingSetBytes),
    ),
    afterOCR: after,
    afterClear: await sample(),
  });
}
await writeFile(
  "evaluation/ocr-memory.json",
  JSON.stringify(
    {
      note: "Synthetic printed notice, two OCR/clear cycles. Sum of launched Chromium process working sets may count shared memory more than once; page JS heap excludes OCR worker/WASM. Forced GC only for repeatable retention check. No AI call.",
      baseline,
      cycles,
      pdfRequests,
    },
    null,
    2,
  ),
);
console.log({ baseline, cycles, pdfRequests });
await browser.close();
