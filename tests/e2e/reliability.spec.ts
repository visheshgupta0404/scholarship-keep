import { test, expect } from "@playwright/test";
import {
  sampleDocuments,
  sampleAnalysis,
  ref,
  pair,
} from "../../shared/sample";
test("source review reader labels survive tabs and reset for replaced sources", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page.locator(".source-review summary").click();
  const selection = page
    .getByRole("combobox", { name: /Review classification:/ })
    .first();
  await selection.selectOption("background");
  await expect(
    page.getByText(/Reader classification · Background information/).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: "Requirements", exact: true }).click();
  await page.getByRole("button", { name: "Overview", exact: true }).click();
  await page.locator(".source-review summary").click();
  await expect(
    page.getByRole("combobox", { name: /Review classification:/ }).first(),
  ).toHaveValue("background");
  await page.getByRole("button", { name: "Documents", exact: true }).click();
  await page
    .getByLabel("Extracted text for page 1")
    .fill(sampleDocuments[0].pages[0].text + "\nFictional source edit.");
  await expect(page.locator(".source-review")).toHaveCount(0);
});

test("structured answer and verification option cross the API boundary", async ({
  page,
}) => {
  let verification = false;
  await page.route("**/api/ask", async (route) => {
    verification = route.request().postDataJSON().verify;
    await route.fulfill({
      json: {
        data: {
          status: "answered",
          text: pair("INR 40,000", "INR 40,000"),
          conditions: pair("Tuition only.", "केवल शिक्षण शुल्क।"),
          unknowns: [
            pair("Payment date is not stated.", "भुगतान की तारीख नहीं बताई गई।"),
          ],
          claims: [
            {
              text: pair("INR 40,000", "INR 40,000"),
              citations: ref("coverage"),
            },
          ],
          citations: ref("coverage"),
          verification: "reviewed",
        },
      },
    });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByRole("checkbox", { name: /Extra source check for complex/ })
    .check();
  await page
    .getByLabel("Ask a question about your documents")
    .fill("What does it cover?");
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  await expect(page.locator(".answer-item")).toContainText("Tuition only");
  await expect(
    page.locator(".answer-item > .quoted-evidence blockquote").first(),
  ).toContainText("tuition fees only");
  await expect(page.locator(".answer-item")).toContainText(
    "Extra model source review completed",
  );
  expect(verification).toBe(true);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(
    page.locator(".answer-item > .quoted-evidence blockquote").first(),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  await page.evaluate(() => {
    const label = document.createElement("div");
    label.textContent = "Automated UI test — simulated API response";
    label.style.cssText =
      "padding:8px;background:#fff0bf;font:12px Arial;text-align:center";
    document.body.insertBefore(label, document.body.firstChild);
  });
  await page.screenshot({
    path: "evaluation/screenshots/judge-inline-evidence-mobile.png",
    fullPage: true,
  });
});

test("flagged OCR needs page review and edits invalidate its confirmation", async ({
  page,
}) => {
  const documents = structuredClone(sampleDocuments);
  documents[0].pages[0].method = "ocr";
  documents[0].pages[0].ocrQuality = {
    confidence: 65,
    suspectTokens: [{ text: "7.5", confidence: 55 }],
    reviewed: false,
  };
  let calls = 0;
  await page.route("**/api/analyse", async (route) => {
    calls++;
    await route.fulfill({
      json: {
        data: sampleAnalysis,
        provenance: { mode: "live", model: "transport-fixture" },
      },
    });
  });
  await page.goto("/");
  await page.evaluate(
    async (data) => {
      await new Promise<void>((resolve, reject) => {
        const r = indexedDB.open("scholarship-keep", 1);
        r.onupgradeneeded = () => {
          if (!r.result.objectStoreNames.contains("workspace"))
            r.result.createObjectStore("workspace");
        };
        r.onsuccess = () => {
          const db = r.result,
            tx = db.transaction("workspace", "readwrite");
          tx.objectStore("workspace").put({ version: 1, data }, "current");
          tx.oncomplete = () => {
            db.close();
            resolve();
          };
        };
        r.onerror = () => reject(r.error);
      });
    },
    { documents, analysis: null, statuses: {}, mode: null, model: "" },
  );
  await page.reload();
  await page.getByRole("button", { name: "Restore saved workspace" }).click();
  await expect(page.getByText("OCR engine score: 65 / 100")).toBeVisible();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await expect(page.getByText(/Review the flagged OCR pages/)).toBeVisible();
  expect(calls).toBe(0);
  await page
    .getByRole("checkbox", { name: /I checked this flagged page/ })
    .check();
  await page
    .getByLabel("Extracted text for page 1")
    .fill(documents[0].pages[0].text + "\nReviewed transcription.");
  await expect(
    page.getByRole("checkbox", { name: /I checked this flagged page/ }),
  ).not.toBeChecked();
});
