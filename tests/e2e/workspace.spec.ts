import { test, expect } from "@playwright/test";
test("sample workspace: evidence, Hindi and checklist without an AI call", async ({
  page,
}) => {
  let calls = 0;
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().includes("/api/")) calls++;
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Your renewal, in focus." }),
  ).toBeVisible();
  await expect(page.getByText("Fictional example · prewritten")).toBeVisible();
  await page.getByRole("button", { name: "Source · p. 1" }).first().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(
    page.getByRole("dialog").getByText("Quotation matched to supplied text"),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "नवीनीकरण, अब स्पष्ट।" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByRole("button", { name: "My checklist" }).click();
  await page
    .getByRole("checkbox", {
      name: "Mark complete: Check your academic record",
      exact: true,
    })
    .check();
  await expect(
    page.getByRole("heading", { name: "1 of 6 marked complete" }),
  ).toBeVisible();
  expect(calls).toBe(0);
});
test("real PDF upload, consent and live API boundary", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/udaya-renewal-policy.pdf");
  await expect(
    page.getByRole("heading", { name: "Check what was read." }),
  ).toBeVisible();
  await expect(page.getByLabel("Extracted text for page 1")).toContainText(
    "75 percent",
  );
  await expect(
    page.getByRole("button", { name: "Build my renewal plan" }),
  ).toBeDisabled();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  const config = await (await request.get("/api/health")).json();
  if (!config.aiConfigured) {
    await page.getByRole("button", { name: "Build my renewal plan" }).click();
    await expect(page.getByRole("alert")).toContainText("not configured");
    await expect(
      page.getByRole("heading", { name: "Check what was read." }),
    ).toBeVisible();
  }
});
test("explicit persistence and clearing", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByText("Device settings", { exact: true }).click();
  await page
    .getByRole("checkbox", { name: "Save text and plan on this device" })
    .check();
  await page.waitForTimeout(300);
  await page.reload();
  await page.getByRole("button", { name: "Restore saved workspace" }).click();
  await expect(
    page.getByRole("heading", { name: "Your renewal, in focus." }),
  ).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "Clear workspace", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "Analyse documents", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: "Restore saved workspace" }),
  ).toHaveCount(0);
});
test("mobile workspace has no horizontal page overflow and can clear", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
  await expect(
    page
      .locator(".mobile-controls")
      .getByRole("button", { name: "Clear workspace" }),
  ).toBeVisible();
});
