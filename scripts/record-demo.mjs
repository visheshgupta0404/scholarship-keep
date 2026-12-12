import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
import { spawnSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
const base =
  process.env.APP_URL || "https://scholarship-keep.visheshg990.workers.dev";
await fs.mkdir("demo-assets", { recursive: true });
function wavDuration(data) {
  let offset = 12,
    rate = 0,
    bytes = 0;
  while (offset + 8 <= data.length) {
    const id = data.toString("ascii", offset, offset + 4),
      n = data.readUInt32LE(offset + 4);
    if (id === "fmt ") rate = data.readUInt32LE(offset + 16);
    if (id === "data") bytes = n;
    offset += 8 + n + (n % 2);
  }
  if (!rate || !bytes) throw new Error("Invalid narration WAV.");
  return bytes / rate;
}
const durations = await Promise.all(
  Array.from({ length: 8 }, async (_, i) =>
    wavDuration(await fs.readFile(`demo-assets/${i}.wav`)),
  ),
);
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1366, height: 900 },
  recordVideo: { dir: "demo-assets/raw", size: { width: 1366, height: 900 } },
});
const page = await context.newPage();
const video = page.video();
const offsets = [];
const began = Date.now();
async function narrate(index) {
  offsets[index] = (Date.now() - began) / 1000;
  console.log(`Recording segment ${index + 1}/8`);
  await page.waitForTimeout(Math.ceil((durations[index] + 0.5) * 1000));
}
try {
  await page.goto(base);
  await page
    .getByRole("heading", {
      name: "Your scholarship. Every condition. A clear next step.",
    })
    .waitFor();
  await narrate(0);
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/udaya-renewal-policy.pdf");
  await page.getByRole("heading", { name: "Check what was read." }).waitFor();
  await page.locator(".scope-panel").scrollIntoViewIfNeeded();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await narrate(1);
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await page
    .getByText("Live AI analysis", { exact: true })
    .waitFor({ timeout: 80000 });
  await narrate(2);
  await page.getByRole("button", { name: "Requirements", exact: true }).click();
  await page
    .locator(".requirement-card")
    .filter({ hasText: /CGPA|attendance/i })
    .first()
    .getByRole("button", { name: "Source · p. 1" })
    .first()
    .click();
  await page.getByRole("dialog").waitFor();
  await page.locator(".pdf-page canvas").waitFor();
  await page
    .getByText("Rendering the original page…", { exact: true })
    .waitFor({ state: "hidden" });
  await narrate(3);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  const readingNarration = narrate(4);
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await page.waitForTimeout(3000);
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "Simple view", exact: true }).click();
  await page.waitForTimeout(3500);
  await page
    .getByRole("button", { name: "Show full view", exact: true })
    .click();
  await page.getByRole("button", { name: "My checklist" }).click();
  await page.locator(".task-check input").first().check();
  await readingNarration;
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByLabel("Upload revised notice")
    .setInputFiles("public/samples/udaya-revised-notice.pdf");
  await page
    .locator(".comparison-panel .review-document")
    .getByText("udaya-revised-notice.pdf", { exact: true })
    .waitFor();
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  await page.getByRole("button", { name: "Compare with live AI" }).click();
  await page.locator(".comparison-result").waitFor({ timeout: 80000 });
  await narrate(5);
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByLabel("Ask a question about your documents")
    .fill("What exact date will the scholarship be paid?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await page
    .getByText("Not stated in your documents", { exact: true })
    .waitFor({ timeout: 80000 });
  await narrate(6);
  await page.getByRole("button", { name: "My checklist" }).click();
  await page
    .getByRole("button", { name: /Download calendar/ })
    .scrollIntoViewIfNeeded();
  await page
    .getByRole("button", { name: "Prepare clarification draft" })
    .click();
  await narrate(7);
} finally {
  await context.close();
  await browser.close();
}
const raw = await video.path();
const inputArgs = ["-y", "-i", raw];
for (let i = 0; i < 8; i++) inputArgs.push("-i", `demo-assets/${i}.wav`);
const filters = offsets.map(
  (s, i) => `[${i + 1}:a]adelay=${Math.round(s * 1000)}:all=1[a${i}]`,
);
filters.push(
  `${offsets.map((_, i) => `[a${i}]`).join("")}amix=inputs=8:normalize=0:duration=longest[audio]`,
);
const output = "Scholarship-Keep-Demo.mp4";
const r = spawnSync(
  ffmpeg,
  [
    ...inputArgs,
    "-filter_complex",
    filters.join(";"),
    "-map",
    "0:v",
    "-map",
    "[audio]",
    "-c:v",
    "libx264",
    "-preset",
    "fast",
    "-crf",
    "23",
    "-c:a",
    "aac",
    "-b:a",
    "128k",
    "-pix_fmt",
    "yuv420p",
    "-movflags",
    "+faststart",
    "-shortest",
    output,
  ],
  { encoding: "utf8", timeout: 120000 },
);
if (r.status !== 0)
  throw new Error(
    "Video encoding failed. Inspect demo-assets; no successful video is claimed.",
  );
const durationSeconds = Math.round((Date.now() - began) / 1000);
await fs.writeFile(
  "demo-assets/recording.json",
  JSON.stringify(
    {
      base,
      recordedAt: new Date().toISOString(),
      narration: "Stock Microsoft David synthetic voice",
      offsets,
      segmentDurations: durations,
      output,
      recordingWallSeconds: durationSeconds,
      note: "Real deployed UI and real AI calls using fictional documents; no result mock.",
    },
    null,
    2,
  ),
);
console.log("Created", output);
