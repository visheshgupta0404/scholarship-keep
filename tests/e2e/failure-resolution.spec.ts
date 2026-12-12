import { test, expect } from "@playwright/test";
import { sampleAnalysis, sampleDocuments } from "../../shared/sample";
import { addSourceReviewTasks } from "../../shared/review-tasks";
test("unresolved clauses render as review tasks and never as interpreted obligations", async ({
  page,
}) => {
  const a = structuredClone(sampleAnalysis);
  a.requirements = a.requirements.filter((r) => !r.deadlineISO);
  const data = addSourceReviewTasks(a, sampleDocuments);
  await page.route("**/api/analyse", (route) =>
    route.fulfill({
      json: {
        data,
        provenance: { mode: "live", model: "simulated-transport" },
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
  await expect(
    page.getByText("Live AI analysis", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Requirements", exact: true }).click();
  await expect(
    page
      .getByText(
        "Unresolved — source review task, not an interpreted obligation",
        { exact: true },
      )
      .first(),
  ).toBeVisible();
  await expect(page.locator(".requirement-card").last()).toContainText(
    "Submit the renewal form",
  );
  await expect(
    page.getByText(/Some possible obligations still need source review/),
  ).toBeVisible();
});
