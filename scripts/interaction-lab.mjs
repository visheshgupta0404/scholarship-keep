import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const b = await chromium.launch();
const page = await b.newPage({
  viewport: { width: 390, height: 844 },
  isMobile: true,
});
const c = await page.context().newCDPSession(page);
await c.send("Emulation.setCPUThrottlingRate", { rate: 4 });
await page.addInitScript(() => {
  window.events = [];
  new PerformanceObserver((l) => {
    for (const e of l.getEntries())
      if (e.interactionId)
        window.events.push({ name: e.name, duration: e.duration });
  }).observe({ type: "event", buffered: true, durationThreshold: 16 });
});
await page.goto("https://scholarship-keep.visheshg990.workers.dev/");
const start = Date.now();
await page
  .getByRole("button", { name: "Explore the fictional sample" })
  .click();
await page.getByRole("heading", { name: "Your renewal, in focus." }).waitFor();
const sampleReadyMs = Date.now() - start;
for (const name of [
  "Requirements",
  "Checklist",
  "Ask a question",
  "Documents",
  "Overview",
]) {
  const button = page.getByRole("button", { name, exact: true });
  if (await button.count()) await button.first().click();
}
await page.waitForTimeout(500);
const events = await page.evaluate(() => window.events);
await writeFile(
  "evaluation/interaction-lab.json",
  JSON.stringify(
    {
      note: "4x CPU, mobile viewport, sample then tab clicks; raw Event Timing durations >=16ms. Not field INP. Sample readiness includes click automation and async imports.",
      sampleReadyMs,
      events,
      maxRecordedEventMs: Math.max(0, ...events.map((e) => e.duration)),
    },
    null,
    2,
  ),
);
console.log({ sampleReadyMs, events });
await b.close();
