import { chromium, expect } from "@playwright/test";
import fs from "node:fs/promises";
import { spawnSync } from "node:child_process";
import ffmpeg from "ffmpeg-static";
const root = "demo-assets/final",
  base = "https://scholarship-keep.visheshg990.workers.dev";
const scenes = JSON.parse(
  await fs.readFile("scripts/final-demo-narration.json", "utf8"),
);
function duration(file) {
  const r = spawnSync(ffmpeg, ["-hide_banner", "-i", file], {
    encoding: "utf8",
  });
  const m = r.stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!m) throw Error("Missing audio: " + file);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}
const targets = scenes.map(
  (s, i) =>
    Math.ceil((duration(root + "/voice-" + i + ".mp3") + 1.1) * 30) / 30,
);
const expected = targets.reduce((a, b) => a + b, 0) - 7 * 0.4;
if (expected > 177)
  throw Error("Narration edit would exceed safe duration: " + expected);
const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { width: 1600, height: 720 },
  deviceScaleFactor: 1,
  recordVideo: { dir: root + "/raw", size: { width: 1600, height: 720 } },
});
await context.addInitScript(() => {
  addEventListener("DOMContentLoaded", () => {
    document.documentElement.style.zoom = "1.08";
    const s = document.createElement("style");
    s.textContent =
      "html{scroll-behavior:smooth} .demo-pointer{position:fixed;z-index:2147483647;width:18px;height:18px;border:2px solid #007c70;background:#007c7022;border-radius:50%;pointer-events:none;transform:translate(-50%,-50%)}";
    document.head.append(s);
    const c = document.createElement("div");
    c.className = "demo-pointer";
    c.style.left = "-100px";
    document.body.append(c);
    document.addEventListener("pointermove", (e) => {
      c.style.left = e.clientX + "px";
      c.style.top = e.clientY + "px";
    });
    document.addEventListener("pointerdown", () =>
      c.animate(
        [
          { boxShadow: "0 0 0 0 #008b7c88" },
          { boxShadow: "0 0 0 18px #008b7c00" },
        ],
        { duration: 600 },
      ),
    );
  });
});
const page = await context.newPage(),
  raw = page.video(),
  epoch = Date.now(),
  operations = [],
  shots = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const pause = (s) => page.waitForTimeout(s * 1000);
async function scroll(locator) {
  await locator.evaluate((el) =>
    el.scrollIntoView({ behavior: "smooth", block: "center" }),
  );
  await pause(0.65);
}
async function click(locator) {
  await locator.scrollIntoViewIfNeeded();
  const b = await locator.boundingBox();
  if (b)
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 18 });
  await pause(0.18);
  await locator.click();
  await pause(0.25);
}
async function shot(name, target, fn = async () => {}) {
  const start = (Date.now() - epoch) / 1000 + 0.25;
  await pause(0.4);
  await fn();
  const elapsed = (Date.now() - epoch) / 1000 - start;
  const seconds = Math.ceil(Math.max(target, elapsed + 0.35) * 30) / 30;
  await pause(
    Math.max(0, start + seconds + 0.25 - (Date.now() - epoch) / 1000),
  );
  const v = { type: "video", name, start, duration: seconds };
  shots.push(v);
  console.log("Captured", name, seconds.toFixed(2));
  return v;
}
async function operation(name, promise) {
  const r = await promise,
    data = await r.json();
  operations.push({
    name,
    status: r.status(),
    data,
    recordedAt: new Date().toISOString(),
  });
  await fs.writeFile(
    root + "/live-operations.json",
    JSON.stringify(operations, null, 2),
  );
  if (r.status() !== 200)
    throw Error(name + " failed: " + JSON.stringify(data));
  return data;
}
async function ask(text, name) {
  await page.getByLabel("Ask a question about your documents").fill(text);
  const event = page.waitForResponse((r) => r.url().endsWith("/api/ask"), {
    timeout: 115000,
  });
  await click(page.getByRole("button", { name: "Ask", exact: true }));
  return operation(name, event);
}
const media = [];
let pending;
try {
  await page.goto(base);
  await expect(
    page.getByRole("heading", {
      name: "Your scholarship. Every condition. A clear next step.",
    }),
  ).toBeVisible();
  const landingTarget = targets[0] - 5.5 + 0.4;
  const landing = await shot("landing-upload", landingTarget, async () => {
    await pause(Math.max(3, landingTarget - 2.7));
    await page
      .getByLabel("Upload scholarship documents")
      .setInputFiles("public/samples/udaya-renewal-policy.pdf");
    await expect(
      page.getByRole("heading", { name: "Check what was read." }),
    ).toBeVisible();
  });
  media.push([
    {
      type: "image",
      path: root + "/intro.png",
      duration: 5.5,
      badge: "FICTIONAL DOCUMENTS · GENUINE AI REQUESTS",
    },
    landing,
  ]);
  const pdf = await shot("pdf-review", 5.5, async () => {
    await scroll(page.locator(".review-document").first());
    await pause(3.8);
  });
  const photo = await context.newPage();
  await photo.goto(base);
  await photo
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/printed-notice.png");
  await expect(photo.getByLabel("Extracted text for page 1")).toHaveValue(
    /15 January 2027/,
    { timeout: 150000 },
  );
  await photo.locator(".review-document").first().scrollIntoViewIfNeeded();
  await photo.screenshot({ path: root + "/photo-ocr.png" });
  await photo.close();
  const review = await shot(
    "scope-consent",
    targets[1] - 5.5 - 4 + 0.8,
    async () => {
      await scroll(page.locator(".scope-panel"));
      await pause(2.3);
      await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
      await pause(1.8);
      pending = page.waitForResponse((r) => r.url().endsWith("/api/analyse"), {
        timeout: 115000,
      });
      await click(page.getByRole("button", { name: "Build my renewal plan" }));
      await pause(0.8);
    },
  );
  media.push([
    pdf,
    {
      type: "image",
      path: root + "/photo-ocr.png",
      duration: 4,
      badge: "LOCAL OCR · SYNTHETIC PRINTED-PAGE IMAGE",
    },
    review,
  ]);
  const plan = await operation("live-policy-analysis", pending);
  await expect(
    page.getByText("Live AI analysis", { exact: true }),
  ).toBeVisible();
  const planShot = await shot("conditions-and-risk", targets[2], async () => {
    await scroll(page.locator(".fact-grid"));
    await pause(3.5);
    await click(
      page.getByRole("button", { name: "Requirements", exact: true }),
    );
    await scroll(
      page.locator(".requirement-card").filter({ hasText: /CGPA/ }).first(),
    );
    await pause(4);
    await scroll(
      page
        .locator(".requirement-card")
        .filter({ hasText: /medical|70 percent|70%/i })
        .first(),
    );
    await pause(4);
    await scroll(
      page
        .locator(".requirement-card")
        .filter({ hasText: /15 January 2027/ })
        .first(),
    );
    await pause(2);
  });
  media.push([planShot]);
  await scroll(
    page.locator(".requirement-card").filter({ hasText: /CGPA/ }).first(),
  );
  const evidence = await shot("source-and-checklist", targets[3], async () => {
    await click(
      page
        .locator(".requirement-card")
        .filter({ hasText: /CGPA/ })
        .first()
        .getByRole("button", { name: "Source · p. 1", exact: true })
        .first(),
    );
    await expect(page.locator(".pdf-page canvas")).toBeVisible();
    await expect(
      page.getByText("Rendering the original page…", { exact: true }),
    ).toHaveCount(0);
    await pause(5.3);
    await page.keyboard.press("Escape");
    await click(
      page.getByRole("button", { name: "My checklist", exact: true }),
    );
    await page.locator(".task-check input").first().check();
    await scroll(
      page
        .locator(".checklist-item")
        .filter({ hasText: /15 January 2027/ })
        .first(),
    );
    await pause(3.8);
    await scroll(page.locator(".export-panel"));
    const event = page.waitForEvent("download");
    await click(
      page.getByRole("button", {
        name: "Download evidence packet",
        exact: true,
      }),
    );
    await (await event).saveAs(root + "/downloaded-evidence.json");
    await pause(1.2);
  });
  media.push([evidence]);
  await click(page.getByRole("button", { name: "Overview", exact: true }));
  const access = await shot("hindi-simple-settings", targets[4], async () => {
    await click(page.getByRole("button", { name: "हिन्दी", exact: true }));
    await scroll(page.locator(".reading-tools"));
    await pause(3);
    await click(page.getByRole("button", { name: "सरल रूप", exact: true }));
    await pause(3.4);
    await click(page.getByRole("button", { name: "English", exact: true }));
    await click(
      page.getByRole("button", { name: "Show full view", exact: true }),
    );
    await click(page.getByText("Device settings", { exact: true }));
    await pause(2.5);
  });
  media.push([access]);
  await click(
    page.getByRole("button", { name: "Ask a question", exact: true }),
  );
  const docs = await ask("Which documents do I need?", "document-question");
  if (
    !docs.data.documentInstructions?.some((c) => /renewal form/.test(c.quote))
  )
    throw Error("Document inventory lacks form");
  const unknown = await ask(
    "When will the scholarship be paid?",
    "unknown-payment-question",
  );
  if (unknown.data.status !== "not-stated")
    throw Error("Payment answer is not explicitly unknown");
  const questions = await shot(
    "questions-and-unknown",
    targets[5],
    async () => {
      await scroll(page.locator(".answer-item").first());
      await pause(4);
      await scroll(
        page
          .locator(".document-inventory")
          .first()
          .locator("blockquote")
          .filter({ hasText: /Submit the renewal form/ })
          .first(),
      );
      await pause(4);
      await scroll(page.locator(".answer-item").last());
      await pause(4.5);
    },
  );
  media.push([questions]);
  await click(
    page.getByRole("button", { name: "Compare update", exact: true }),
  );
  await page
    .getByLabel("Upload revised notice")
    .setInputFiles("public/samples/udaya-revised-notice.pdf");
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  pending = page.waitForResponse((r) => r.url().endsWith("/api/compare"), {
    timeout: 115000,
  });
  await click(
    page.getByRole("button", { name: "Compare with live AI", exact: true }),
  );
  const compare = await operation("live-notice-comparison", pending);
  if (compare.data.applicability !== "same-scope")
    throw Error("Notice applicability is uncertain");
  await scroll(page.locator(".comparison-result"));
  const comparison = await shot("revision-evidence", 8, async () => {
    await pause(3);
    await scroll(page.locator(".before-after").first());
    await pause(2.3);
    await page
      .getByRole("checkbox", { name: /I reviewed checklist impact/ })
      .check();
    await click(
      page.getByRole("button", {
        name: "Review documents and rebuild plan",
        exact: true,
      }),
    );
  });
  const recovery = await shot("review-recovery-consent", 5, async () => {
    await scroll(
      page.getByRole("region", { name: "Rebuild recovery", exact: true }),
    );
    await pause(1.5);
    await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
    pending = page.waitForResponse((r) => r.url().endsWith("/api/analyse"), {
      timeout: 115000,
    });
    await click(
      page.getByRole("button", { name: "Build my renewal plan", exact: true }),
    );
    await pause(0.6);
  });
  const updated = await operation("live-reviewed-rebuild", pending);
  if (
    !updated.data.requirements.some((r) => r.deadlineISO === "2027-01-22") ||
    updated.data.requirements.some((r) => r.deadlineISO === "2027-01-15")
  )
    throw Error("Updated active dates did not validate");
  const rebuilt = await shot(
    "rebuilt-plan-calendar",
    Math.max(7, targets[6] - comparison.duration - recovery.duration + 0.8),
    async () => {
      await click(
        page.getByRole("button", { name: "My checklist", exact: true }),
      );
      await scroll(
        page
          .locator(".checklist-item")
          .filter({ hasText: /22 January 2027/ })
          .first(),
      );
      await pause(3.8);
      await scroll(page.locator(".export-panel"));
      const e = page.waitForEvent("download");
      await click(page.getByRole("button", { name: /Download calendar/ }));
      const download = await e;
      await download.saveAs(root + "/updated-calendar.ics");
      const text = await fs.readFile(root + "/updated-calendar.ics", "utf8");
      if (
        !text.includes("DTSTART;VALUE=DATE:20270122") ||
        text.includes("DTSTART;VALUE=DATE:20270115")
      )
        throw Error("Calendar does not match revised plan");
      await pause(1);
    },
  );
  media.push([
    comparison,
    recovery,
    { ...rebuilt, badge: "UPDATED PLAN + VERIFIED CALENDAR · 22 JAN 2027" },
  ]);
  media.push([
    {
      type: "image",
      path: root + "/closing.png",
      duration: targets[7],
      badge: "PUBLIC PROTOTYPE · SYNTHETIC NARRATION",
    },
  ]);
  await fs.writeFile(
    root + "/capture.json",
    JSON.stringify(
      {
        base,
        recordedAt: new Date().toISOString(),
        viewport: { width: 1600, height: 720 },
        zoom: 1.08,
        targets,
        media,
        operations,
        errors,
        note: "Genuine public UI and live Gemini requests. No routes or model results mocked. Processing waits are removed; photo is a synthetic printed-page image. All source documents are fictional.",
      },
      null,
      2,
    ),
  );
  if (errors.length) throw Error("Browser errors: " + errors.join(";"));
} finally {
  await context.close();
  await browser.close();
}
const rawPath = await raw.path();
const meta = JSON.parse(await fs.readFile(root + "/capture.json", "utf8"));
meta.rawPath = rawPath;
meta.wallSeconds = (Date.now() - epoch) / 1000;
await fs.writeFile(root + "/capture.json", JSON.stringify(meta, null, 2));
console.log("Capture complete", rawPath);
