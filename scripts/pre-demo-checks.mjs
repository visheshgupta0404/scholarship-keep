import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
const checks = [],
  errors = [];
p.on("pageerror", (e) => errors.push(e.message));
await p.goto(
  process.env.APP_URL || "https://scholarship-keep.visheshg990.workers.dev/",
);
await p.getByRole("button", { name: "Explore the fictional sample" }).click();
await p.getByRole("heading", { name: "Your renewal, in focus." }).waitFor();
await p
  .getByRole("button", { name: "Source · p. 1", exact: true })
  .first()
  .focus();
await p.keyboard.press("Enter");
await p.getByRole("dialog").waitFor();
await p.keyboard.press("Escape");
checks.push({
  name: "Keyboard Enter opens source and Escape closes it",
  passed: (await p.getByRole("dialog").count()) === 0,
});
for (const lang of ["English", "हिन्दी"]) {
  await p.getByRole("button", { name: lang, exact: true }).click();
  await p.evaluate(() => (document.documentElement.style.zoom = "2"));
  await p.waitForTimeout(200);
  const metrics = await p.evaluate(() => ({
    width: innerWidth,
    contentWidth: document.documentElement.scrollWidth,
  }));
  const clipped = await p
    .locator(".fact-card,.workspace-columns .panel")
    .evaluateAll((nodes) =>
      nodes
        .filter((n) => n.scrollWidth > n.clientWidth + 2)
        .map((n) => ({
          className: n.className,
          width: n.clientWidth,
          content: n.scrollWidth,
        })),
    );
  checks.push({
    name: `${lang} at simulated 200 percent CSS zoom`,
    passed: metrics.contentWidth <= metrics.width + 1 && clipped.length === 0,
    metrics,
    clipped,
    note: "CSS zoom lab check, not assistive-technology or physical-device certification.",
  });
  await p.screenshot({
    path: `evaluation/screenshots/pre-demo-${lang === "English" ? "english" : "hindi"}-zoom.png`,
    fullPage: true,
  });
  await p.evaluate(() => (document.documentElement.style.zoom = "1"));
}
await p.getByRole("button", { name: "English", exact: true }).click();
await p.setViewportSize({ width: 390, height: 844 });
await p.getByRole("button", { name: "Compare update", exact: true }).click();
await p.getByRole("button", { name: "Explore the prewritten update" }).click();
await p
  .getByRole("heading", { name: "What changed in my checklist?" })
  .waitFor();
checks.push({
  name: "390 px update-impact layout",
  passed: await p.evaluate(
    () => document.documentElement.scrollWidth <= innerWidth + 1,
  ),
});
checks.push({
  name: "No browser runtime errors",
  passed: errors.length === 0,
  errors,
});
await fs.writeFile(
  "evaluation/pre-demo-accessibility.json",
  JSON.stringify(
    {
      runAt: new Date().toISOString(),
      base: "https://scholarship-keep.visheshg990.workers.dev",
      note: "Uses the visibly labeled prewritten sample. No model calls, recording or audio generation.",
      checks,
    },
    null,
    2,
  ),
);
console.log(checks);
await b.close();
if (checks.some((c) => !c.passed)) process.exitCode = 1;
