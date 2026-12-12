import { chromium } from "@playwright/test";
import { writeFile } from "node:fs/promises";
const results = [];
for (let i = 0; i < 3; i++) {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    deviceScaleFactor: 1,
  });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false,
    latency: 150,
    downloadThroughput: 200000,
    uploadThroughput: 93750,
  });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
  await page.addInitScript(() => {
    window.lab = { lcp: 0, cls: 0, longTasks: 0 };
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.lab.lcp = e.startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries())
        if (!e.hadRecentInput) window.lab.cls += e.value;
    }).observe({ type: "layout-shift", buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.lab.longTasks += e.duration;
    }).observe({ type: "longtask", buffered: true });
  });
  await page.goto(
    process.env.APP_URL || "https://scholarship-keep.visheshg990.workers.dev/",
  );
  await page.waitForTimeout(2500);
  results.push(
    await page.evaluate(() => ({
      ...window.lab,
      fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime,
      jsBytes: performance
        .getEntriesByType("resource")
        .filter((r) => r.name.endsWith(".js"))
        .reduce((n, r) => n + r.encodedBodySize, 0),
      overflow: document.documentElement.scrollWidth > innerWidth,
    })),
  );
  await browser.close();
}
await writeFile(
  process.argv[2] || "evaluation/performance-before.json",
  JSON.stringify(
    {
      conditions:
        "Chromium, 390x844, cold contexts, 150ms latency, 1.6Mbps download, 4x CPU slowdown; 3 runs; laboratory data",
      results,
    },
    null,
    2,
  ),
);
console.log(results);
