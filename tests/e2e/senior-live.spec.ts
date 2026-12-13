import { test, expect } from "@playwright/test";
import fs from "node:fs/promises";
test("senior real-provider flow: form completeness, quoted inventory and successful revised rebuild", async ({
  page,
}) => {
  test.skip(process.env.RUN_LIVE_AI !== "1", "Opt-in actual free AI quota");
  test.setTimeout(300000);
  const browserErrors: string[] = [];
  page.on("pageerror", (e) => browserErrors.push(e.message));
  const evidence: Record<string, unknown> = {
    url: process.env.APP_URL ?? "local",
    checkedAt: new Date().toISOString(),
  };
  await fs.mkdir("evaluation/senior-fixes", { recursive: true });
  const capture = async (
    name: string,
    event: Promise<import("@playwright/test").Response>,
  ) => {
    const response = await event;
    const result = await response.json();
    evidence[name] = { status: response.status(), result };
    await fs.writeFile(
      "evaluation/senior-fixes/real-flow.json",
      JSON.stringify(evidence, null, 2),
    );
    expect(response.status(), JSON.stringify(result)).toBe(200);
    return result;
  };
  await page.goto("/");
  await page
    .getByLabel("Upload scholarship documents")
    .setInputFiles("public/samples/udaya-renewal-policy.pdf");
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  let event = page.waitForResponse((r) => r.url().endsWith("/api/analyse"), {
    timeout: 105000,
  });
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  let result = await capture("initial", event);
  expect(
    result.data.requirements.some(
      (r: any) =>
        /renewal form/i.test(r.action.en) ||
        (r.origin === "source-review" &&
          r.citations.some((c: any) => /renewal form/i.test(c.quote))),
    ),
  ).toBe(true);
  expect(
    result.data.requirements.some(
      (r: any) =>
        r.origin === "source-review" &&
        /^A medical exception request also requires/.test(r.citations[0].quote),
    ),
  ).toBe(false);
  await page
    .getByRole("button", { name: "Ask a question", exact: true })
    .click();
  await page
    .getByLabel("Ask a question about your documents")
    .fill("Which documents do I need?");
  event = page.waitForResponse((r) => r.url().endsWith("/api/ask"), {
    timeout: 105000,
  });
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  result = await capture("documents", event);
  await expect(page.locator(".document-inventory")).toContainText(
    "renewal form",
  );
  expect(
    result.data.documentInstructions.some((c: any) =>
      /renewal form/.test(c.quote),
    ),
  ).toBe(true);
  expect(
    /renewal form/i.test(result.data.text.en) ||
      result.data.status === "ambiguous",
  ).toBe(true);
  await page
    .getByLabel("Ask a question about your documents")
    .fill("What exact date will the scholarship be paid?");
  event = page.waitForResponse((r) => r.url().endsWith("/api/ask"), {
    timeout: 105000,
  });
  await page.getByRole("button", { name: "Ask", exact: true }).click();
  result = await capture("unknownPayment", event);
  expect(result.data.status).toBe("not-stated");
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByLabel("Upload revised notice")
    .setInputFiles("public/samples/udaya-revised-notice.pdf");
  await page.getByRole("checkbox", { name: /I reviewed the new text/ }).check();
  event = page.waitForResponse((r) => r.url().endsWith("/api/compare"), {
    timeout: 105000,
  });
  await page.getByRole("button", { name: "Compare with live AI" }).click();
  result = await capture("comparison", event);
  expect(result.data.applicability).toBe("same-scope");
  await expect(page.locator(".comparison-result")).toContainText(
    "22 January 2027",
  );
  await page
    .getByRole("checkbox", { name: /I reviewed checklist impact/ })
    .check();
  await page
    .getByRole("button", { name: "Review documents and rebuild plan" })
    .click();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  event = page.waitForResponse((r) => r.url().endsWith("/api/analyse"), {
    timeout: 105000,
  });
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  result = await capture("rebuild", event);
  expect(
    result.data.requirements.some((r: any) => r.deadlineISO === "2027-01-22"),
  ).toBe(true);
  expect(
    result.data.requirements.some((r: any) => r.deadlineISO === "2027-01-15"),
  ).toBe(false);
  expect(
    result.data.requirements.some(
      (r: any) =>
        r.origin === "source-review" &&
        r.citations.some((c: any) => c.quote.includes("15 January 2027")),
    ),
  ).toBe(false);
  await expect(
    page.getByRole("button", {
      name: "Return to earlier plan — may be superseded",
    }),
  ).toHaveCount(0);
  await page.getByRole("button", { name: "My checklist", exact: true }).click();
  await expect(
    page
      .locator(".checklist-item")
      .filter({ hasText: "22 January 2027" })
      .first(),
  ).toBeVisible();
  const calendarEvent = page.waitForEvent("download");
  await page.getByRole("button", { name: /Download calendar/ }).click();
  const calendar = await calendarEvent;
  const calendarBody = await fs.readFile((await calendar.path())!, "utf8");
  expect(calendarBody).toContain("DTSTART;VALUE=DATE:20270122");
  expect(calendarBody).not.toContain("DTSTART;VALUE=DATE:20270115");
  await fs.writeFile(
    "evaluation/senior-fixes/rebuilt-calendar.ics",
    calendarBody,
  );
  evidence.browserErrors = browserErrors;
  expect(browserErrors).toEqual([]);
  await fs.writeFile(
    "evaluation/senior-fixes/real-flow.json",
    JSON.stringify(evidence, null, 2),
  );
  await page.screenshot({
    path: "evaluation/senior-fixes/rebuilt-live-checklist.png",
    fullPage: true,
  });
});
