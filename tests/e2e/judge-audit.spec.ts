import { test, expect } from "@playwright/test";
import { sampleAnalysis, sampleDocuments } from "../../shared/sample";
import { pair, ref, updateDocument } from "../../shared/sample";
test("invalid PDF replacement keeps the previous workspace and clear can cancel local image reading", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await expect(
    page.getByText("Fictional example · prewritten", { exact: true }),
  ).toBeVisible();
  await page.getByLabel("Upload scholarship documents").setInputFiles({
    name: "invalid.pdf",
    mimeType: "application/pdf",
    buffer: Buffer.from("%PDF-1.7\nThis is not a valid PDF structure."),
  });
  await expect(page.getByRole("alert")).toContainText(/PDF|Invalid/i);
  await expect(
    page.getByText("Fictional example · prewritten", { exact: true }),
  ).toBeVisible();
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/printed-notice.png");
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Clear workspace", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Explore the fictional sample" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Check what was read." }),
  ).toHaveCount(0);
});
test("editing reviewed text resets consent and prevents an in-flight old plan from returning", async ({
  page,
}) => {
  let release!: () => void;
  let started!: () => void;
  const ready = new Promise<void>((resolve) => (started = resolve));
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route("**/api/analyse", async (route) => {
    started();
    await gate;
    await route
      .fulfill({
        json: {
          data: sampleAnalysis,
          provenance: { mode: "live", model: "transport-fixture" },
        },
      })
      .catch(() => {});
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByRole("button", { name: "Documents", exact: true }).click();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await ready;
  await page
    .getByLabel("Extracted text for page 1")
    .fill(sampleDocuments[0].pages[0].text.replace("75 percent", "95 percent"));
  await expect(
    page.getByRole("checkbox", { name: /I reviewed the text/ }),
  ).not.toBeChecked();
  release();
  await expect(
    page.getByRole("heading", { name: "Check what was read." }),
  ).toBeVisible();
  await expect(page.getByText("Live AI analysis", { exact: true })).toHaveCount(
    0,
  );
});
test("clear remains available during AI work and late answers cannot repopulate it", async ({
  page,
}) => {
  let release!: () => void;
  let started!: () => void;
  const ready = new Promise<void>((r) => (started = r));
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/api/ask", async (route) => {
    started();
    await gate;
    await route
      .fulfill({
        json: {
          data: {
            status: "answered",
            text: pair("Tuition only.", "केवल शिक्षण शुल्क।"),
            citations: ref("coverage"),
          },
        },
      })
      .catch(() => {});
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByLabel("Ask a question about your documents")
    .fill("What costs are covered?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await ready;
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Clear workspace", exact: true })
    .first()
    .click();
  release();
  await expect(
    page.getByRole("button", { name: "Explore the fictional sample" }),
  ).toBeVisible();
  await expect(page.locator(".answer-item")).toHaveCount(0);
});
test("editing a revised notice cancels comparison and resets its consent", async ({
  page,
}) => {
  let release!: () => void;
  let started!: () => void;
  const ready = new Promise<void>((r) => (started = r));
  const gate = new Promise<void>((r) => (release = r));
  await page.route("**/api/compare", async (route) => {
    started();
    await gate;
    await route
      .fulfill({
        json: {
          data: {
            applicability: "same-scope",
            explanation: pair("Matching scope.", "एक ही दायरा।"),
            changes: [],
          },
        },
      })
      .catch(() => {});
  });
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
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  await page.getByRole("button", { name: "Compare with live AI" }).click();
  await ready;
  await page.getByText("Review new notice · page 1", { exact: true }).click();
  await page
    .getByLabel("Revised notice text page 1")
    .fill(updateDocument.pages[0].text + "\nFictional edit after request.");
  release();
  await expect(
    page.getByRole("checkbox", { name: /I reviewed the new text/ }),
  ).not.toBeChecked();
  await expect(page.locator(".comparison-result")).toHaveCount(0);
});

test("rejected model output preserves the current plan and allows retry", async ({
  page,
}) => {
  await page.route("**/api/analyse", (route) =>
    route.fulfill({
      status: 422,
      json: {
        error:
          "The AI result could not be verified against the source after one repair attempt. Your workspace is preserved. Please retry or ask the scholarship office; no unsupported result was accepted.",
      },
    }),
  );
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByRole("button", { name: "Documents", exact: true }).click();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await expect(page.getByRole("alert")).toContainText("workspace is preserved");
  await expect(page.getByLabel("Extracted text for page 1")).toHaveValue(
    sampleDocuments[0].pages[0].text,
  );
  await expect(
    page.getByRole("button", { name: "Build my renewal plan" }),
  ).toBeEnabled();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(
    page.getByText("Fictional example · prewritten", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("Live AI analysis", { exact: true })).toHaveCount(
    0,
  );
});
