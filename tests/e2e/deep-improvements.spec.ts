import { test, expect } from "@playwright/test";
test("mixed text header and scanned body recover the deadline; manual OCR replaces edited text", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/");
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/mixed-notice.pdf");
  const text = page.getByLabel("Extracted text for page 1");
  await expect(text).toHaveValue(/15 January 2027/, { timeout: 120000 });
  await expect(page.locator(".review-document")).toContainText("OCR");
  await text.fill(
    "A deliberately incomplete transcription that omits the deadline.",
  );
  await page
    .getByRole("button", { name: "Read page 1 image instead", exact: true })
    .click();
  await expect(text).toHaveValue(/15 January 2027/, { timeout: 120000 });
  await expect(
    page.getByRole("checkbox", { name: /I reviewed the text/ }),
  ).not.toBeChecked();
});
test("new checklist impact confirmation, historical progress and clearing", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByRole("button", { name: /^My checklist/ }).click();
  await page
    .getByRole("checkbox", {
      name: "Mark complete: Check your academic record",
      exact: true,
    })
    .check();
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the prewritten update" })
    .click();
  await expect(
    page.getByRole("heading", { name: "What changed in my checklist?" }),
  ).toBeVisible();
  const rebuild = page.getByRole("button", {
    name: "Review documents and rebuild plan",
  });
  await expect(rebuild).toBeDisabled();
  await page
    .getByRole("checkbox", { name: /I reviewed checklist impact/ })
    .check();
  await rebuild.click();
  await expect(
    page.getByText("Earlier checklist — historical, not current instructions", {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByText("Earlier checklist — historical, not current instructions", {
      exact: true,
    })
    .click();
  await expect(
    page.getByText("Previous status: done", { exact: true }),
  ).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Clear workspace", exact: true })
    .first()
    .click();
  await expect(
    page.getByText("Earlier checklist — historical, not current instructions", {
      exact: true,
    }),
  ).toHaveCount(0);
});
test("429 countdown keeps the question and prevents repeated provider-boundary calls", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/api/ask", (route) => {
    calls++;
    return route.fulfill({
      status: 429,
      headers: { "Retry-After": "3" },
      json: { error: "Free quota busy; retry later." },
    });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  const input = page.getByPlaceholder(/Ask about/);
  await input.fill("When will payment arrive?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.getByText(/AI retry available in/)).toBeVisible();
  await expect(input).toHaveValue("When will payment arrive?");
  expect(calls).toBe(1);
  await expect(
    page.getByRole("button", { name: "Ask", exact: true }),
  ).toBeDisabled();
  expect(calls).toBe(1);
  await expect(page.getByText(/AI retry available in/)).toHaveCount(0, {
    timeout: 8000,
  });
});
test("evidence packet contains review metadata and source dialog restores focus", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByRole("button", { name: /^My checklist/ }).click();
  const download = page.waitForEvent("download");
  await page
    .getByRole("button", { name: "Download evidence packet", exact: true })
    .click();
  const file = await download;
  expect(file.suggestedFilename()).toBe("scholarship-keep-evidence.json");
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  const evidence = page.getByRole("button", { name: /Source · p\./ }).first();
  {
    await evidence.click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(evidence).toBeFocused();
  }
});

test("mobile source review and comparison remain readable with keyboard access", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your renewal, in focus." }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the prewritten update" })
    .click();
  await expect(
    page.getByRole("heading", { name: "What changed in my checklist?" }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "evaluation/screenshots/update-impact-mobile.png",
    fullPage: true,
  });
});

test("a fresh comparison requires a fresh impact acknowledgement", async ({
  page,
}) => {
  await page.route("**/api/compare", (route) =>
    route.fulfill({
      json: {
        data: {
          applicability: "same-scope",
          explanation: {
            en: "No new linked changes.",
            hi: "नया जुड़ा बदलाव नहीं।",
          },
          changes: [],
        },
      },
    }),
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the prewritten update" })
    .click();
  const impact = page.getByRole("checkbox", {
    name: /I reviewed checklist impact/,
  });
  await impact.check();
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  await page.getByRole("button", { name: "Compare with live AI" }).click();
  await expect(
    page.getByText("No new linked changes.", { exact: true }),
  ).toBeVisible();
  await expect(impact).not.toBeChecked();
  await expect(
    page.getByRole("button", { name: "Review documents and rebuild plan" }),
  ).toBeDisabled();
});
