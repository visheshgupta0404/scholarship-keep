import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
test("prewritten version comparison has before/after evidence and keeps original plan", async ({
  page,
}) => {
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
  await expect(
    page.getByRole("heading", { name: "Submission deadline extended" }),
  ).toBeVisible();
  await expect(
    page.getByText("Author-written example · not live AI"),
  ).toBeVisible();
  await expect(page.locator(".comparison-result")).toContainText(
    "22 January 2027",
  );
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await expect(page.locator(".fact-grid")).toContainText("15 January 2027");
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await expect(page.locator(".comparison-result")).toContainText(
    "22 January 2027",
  );
  await page
    .getByRole("checkbox", { name: /I reviewed checklist impact/ })
    .check();
  await page
    .getByRole("button", { name: "Review documents and rebuild plan" })
    .click();
  await expect(
    page.getByText("You can return to the earlier plan", {
      exact: false,
    }),
  ).toBeVisible();
  await expect(page.locator(".review-document")).toHaveCount(2);
  await expect(page.locator(".review-document").last()).toContainText(
    "Udaya revised notice",
  );
});
test("calendar download, print content and editable clarification draft", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.getByRole("button", { name: "My checklist" }).click();
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download calendar/ }).click();
  const dl = await event;
  const p = await dl.path();
  const body = await fs.readFile(p!, "utf8");
  expect(body).toContain("DTSTART;VALUE=DATE:20270115");
  await page
    .getByRole("button", { name: "Prepare clarification draft" })
    .click();
  await expect(
    page.getByLabel("Edit your clarification message"),
  ).toContainText("Payment date is not stated");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-plan")).toBeVisible();
  await expect(page.locator(".print-plan")).toContainText(
    "signed attendance certificate",
  );
});
test("photographed printed page is OCRed; unreadable page fails honestly", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.setViewportSize({ width: 1100, height: 1300 });
  await page.setContent(
    '<html><body style="margin:0;background:#eee"><article style="font:24px/1.8 Arial;padding:65px;width:950px;background:#fff;transform:rotate(.4deg)"><h1>FICTIONAL SCHOLARSHIP NOTICE</h1><p>Renewal requires a signed attendance certificate and the preceding year transcript.</p><p>Submit the renewal form by 15 January 2027.</p><p>The annual tuition award is INR 40,000. Living expenses are not covered.</p><p>This is fictional nonpersonal demonstration data.</p></article></body></html>',
  );
  const photo = await page.locator("article").screenshot();
  await fs.writeFile("public/samples/printed-notice.png", photo);
  await page.goto("/");
  await page.getByLabel("Upload scholarship documents").setInputFiles({
    name: "printed-notice.png",
    mimeType: "image/png",
    buffer: photo,
  });
  await expect(
    page.getByRole("heading", { name: "Check what was read." }),
  ).toBeVisible({ timeout: 150000 });
  await expect(page.getByLabel("Extracted text for page 1")).toContainText(
    "15 January 2027",
  );
  await expect(page.getByText("OCR · review required")).toBeVisible();
  await page.setContent(
    '<html><body style="margin:0;background:white;width:900px;height:700px"></body></html>',
  );
  const blank = await page.screenshot();
  await fs.writeFile("public/samples/unreadable-page.png", blank);
  await page.goto("/");
  await page.getByLabel("Upload scholarship documents").setInputFiles({
    name: "unreadable.png",
    mimeType: "image/png",
    buffer: blank,
  });
  await expect(page.getByRole("alert")).toContainText(
    "too little readable text",
    { timeout: 150000 },
  );
});
