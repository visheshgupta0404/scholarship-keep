import fs from "node:fs/promises";
import { chromium } from "@playwright/test";
const browser = await chromium.launch();
const context = await browser.newContext();
const page = await context.newPage();
const url =
  "https://drive.google.com/file/d/1JQfccUe_Bjh9i-2J-DtXKpdg83pnNfBu/view";
const response = await page.goto(url, { waitUntil: "domcontentloaded" });
await page.waitForTimeout(6000);
const body = await page.locator("body").innerText();
const frames = page.frames().map((f) => ({ url: f.url() }));
const playback = [];
if (!/still being processed/i.test(body)) {
  for (const frame of page.frames()) {
    const play = frame.getByRole("button", { name: /^Play/ }).first();
    if (await play.isVisible().catch(() => false)) {
      await play.focus();
      await play.press("Enter");
      break;
    }
  }
  await page.waitForTimeout(7000);
  for (const frame of page.frames()) {
    playback.push(
      ...(await frame.locator("video").evaluateAll((videos) =>
        videos.map((v) => ({
          currentTime: v.currentTime,
          duration: v.duration,
          paused: v.paused,
          readyState: v.readyState,
          error: v.error?.message ?? null,
        })),
      )),
    );
  }
}
const result = {
  checkedAt: new Date().toISOString(),
  anonymous: true,
  status: response.status(),
  url: page.url(),
  title: await page.title(),
  processing: /still being processed/i.test(body),
  needsAccess: /request access|you need access/i.test(body),
  body,
  frames,
  playback,
};
await fs.writeFile(
  "demo-assets/final/public-drive-check.json",
  JSON.stringify(result, null, 2),
);
await page.screenshot({ path: "demo-assets/final/public-drive.png" });
console.log(JSON.stringify(result));
await browser.close();
