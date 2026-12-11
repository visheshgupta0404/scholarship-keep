import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
test("public live flow: PDF → grounded plan → unknown answer → update comparison", async ({
  page,
}) => {
  test.skip(
    process.env.RUN_LIVE_AI !== "1",
    "Opt-in only: uses the actual free provider quota.",
  );
  test.setTimeout(240000);
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/");
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/udaya-renewal-policy.pdf");
  await expect(
    page.getByRole("heading", { name: "Check what was read." }),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  const responseEvent = page.waitForResponse(
    (r) => r.url().endsWith("/api/analyse") && r.request().method() === "POST",
    { timeout: 85000 },
  );
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  const response = await responseEvent;
  const result = await response.json();
  expect(response.status(), JSON.stringify(result)).toBe(200);
  expect(result.provenance.mode).toBe("live");
  await expect(
    page.getByText("Live AI analysis", { exact: true }),
  ).toBeVisible();
  await expect(page.locator(".fact-grid")).toContainText("40");
  await page.getByRole("button", { name: "Source · p. 1" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".pdf-page canvas")).toBeVisible();
  await expect(
    page.getByText("Rendering the original page…", { exact: true }),
  ).toHaveCount(0);
  expect(
    await page
      .locator(".pdf-page canvas")
      .evaluate((node: HTMLCanvasElement) => node.width),
  ).toBeGreaterThan(200);
  await page.keyboard.press("Escape");
  await fs.mkdir("evaluation/screenshots", { recursive: true });
  await page.screenshot({
    path: "evaluation/screenshots/live-workspace.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "नवीनीकरण, अब स्पष्ट।" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByLabel("Ask a question about your documents")
    .fill("What exact date will the scholarship be paid?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(
    page.getByText("Not stated in your documents", { exact: true }),
  ).toBeVisible({ timeout: 80000 });
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByLabel("Upload revised notice")
    .setInputFiles("public/samples/udaya-revised-notice.pdf");
  await expect(
    page.getByText("udaya-revised-notice.pdf", { exact: true }),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  await page.getByRole("button", { name: "Compare with live AI" }).click();
  await expect(page.locator(".comparison-result")).toContainText(
    "Live comparison",
    { timeout: 80000 },
  );
  await expect(page.locator(".comparison-result")).toContainText(
    "22 January 2027",
  );
  await page.screenshot({
    path: "evaluation/screenshots/live-comparison.png",
    fullPage: true,
  });
  expect(errors).toEqual([]);
  await fs.writeFile(
    "evaluation/public-browser.json",
    JSON.stringify(
      {
        url: process.env.APP_URL,
        checkedAt: new Date().toISOString(),
        analysisProvenance: result.provenance,
        requirementCount: result.data.requirements.length,
        unknownAnswer: "not-stated",
        comparison: "Live result displays 22 January 2027",
        pageErrors: errors,
        note: "One fictional policy browser flow, not a general accuracy estimate.",
      },
      null,
      2,
    ),
  );
});
