import { chromium } from "@playwright/test";
import fs from "node:fs/promises";
const base = "https://scholarship-keep.visheshg990.workers.dev",
  folder = "work/judge-unfamiliar";
const out =
  process.env.JUDGE_OUTPUT || "evaluation/unfamiliar-judge-initial.json";
const only = process.env.JUDGE_ONLY || "";
const phase = out.includes("initial") ? "initial" : "final";
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1365, height: 950 } });
const records = [],
  pageErrors = [];
p.on("pageerror", (e) => pageErrors.push(e.message));
async function save() {
  await fs.writeFile(
    out,
    JSON.stringify(
      {
        base,
        runAt: new Date().toISOString(),
        note: "Actual public browser actions and real free-model calls. Newly authored fictional documents. Failures retained; no authored answer substituted. Synthetic photo, not a real camera image.",
        records,
        pageErrors,
      },
      null,
      2,
    ),
  );
}
async function call(id, op, action) {
  await p.waitForTimeout(12000);
  const pending = p.waitForResponse(
    (r) => r.url().endsWith("/api/" + op) && r.request().method() === "POST",
    { timeout: 85000 },
  );
  const started = Date.now();
  await action();
  const response = await pending;
  const data = await response.json();
  const record = {
    id,
    status: response.status(),
    durationMs: Date.now() - started,
    result: data,
  };
  records.push(record);
  await save();
  console.log(id, response.status(), data.error || "received");
  return record;
}
async function upload(name) {
  await p.goto(base);
  await p
    .getByLabel("Upload scholarship documents")
    .setInputFiles(`${folder}/${name}`);
  await p.getByLabel("Extracted text for page 1").waitFor({ timeout: 120000 });
  await p.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  for (const checkbox of await p
    .getByRole("checkbox", { name: /I checked this flagged page/ })
    .all())
    await checkbox.check();
}
try {
  if (!only || only === "policy") {
    await upload("policy.pdf");
    const a = await call("kesar-analysis", "analyse", () =>
      p.getByRole("button", { name: "Build my renewal plan" }).click(),
    );
    if (a.status === 200) {
      await p.getByRole("button", { name: "हिन्दी", exact: true }).click();
      await p.screenshot({
        path: `evaluation/screenshots/unfamiliar-kesar-hindi-${phase}.png`,
        fullPage: true,
      });
      await p.getByRole("button", { name: "English", exact: true }).click();
      await p
        .getByRole("button", { name: "Source · p. 1", exact: true })
        .first()
        .click();
      await p.waitForFunction(
        () => document.querySelector(".pdf-page canvas")?.width > 200,
      );
      a.originalPageVisible = await p.locator(".pdf-page canvas").isVisible();
      await p.keyboard.press("Escape");
      await p
        .getByRole("button", { name: "Ask a question", exact: true })
        .click();
      for (const [id, q] of [
        [
          "or-question",
          "Must I submit both an enrolment letter and a bonafide certificate?",
        ],
        [
          "exception-question",
          "Is approval for the attendance exception automatic?",
        ],
        [
          "unknown-question",
          "What exact date will the scholarship money be paid?",
        ],
      ]) {
        await p.getByLabel("Ask a question about your documents").fill(q);
        await call(id, "ask", () =>
          p.getByRole("button", { name: "Ask", exact: true }).click(),
        );
      }
      await p
        .getByRole("button", { name: "Compare update", exact: true })
        .click();
      await p
        .getByLabel("Upload revised notice")
        .setInputFiles(`${folder}/revision.pdf`);
      await p.locator(".comparison-panel .review-document").waitFor();
      await p
        .getByRole("checkbox", { name: /I reviewed the new text/ })
        .check();
      await call("kesar-revision", "compare", () =>
        p.getByRole("button", { name: "Compare with live AI" }).click(),
      );
      await p.screenshot({
        path: `evaluation/screenshots/unfamiliar-kesar-comparison-${phase}.png`,
        fullPage: true,
      });
    }
  }
  if (!only || only === "information") {
    await upload("information.pdf");
    await call("information-no-action", "analyse", () =>
      p.getByRole("button", { name: "Build my renewal plan" }).click(),
    );
  }
  if (!only || only === "photo") {
    await upload("photo.png");
    const text = await p.getByLabel("Extracted text for page 1").inputValue();
    const a = await call("aster-photo", "analyse", () =>
      p.getByRole("button", { name: "Build my renewal plan" }).click(),
    );
    a.ocrText = text;
    await save();
  }
} catch (e) {
  records.push({ id: "browser-harness-or-ui-failure", error: e.message });
  await save();
  console.log("FLOW ERROR", e.message);
} finally {
  await save();
  await b.close();
}
