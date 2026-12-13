import { test, expect } from "@playwright/test";
import { sampleAnalysis, sampleDocuments, pair } from "../../shared/sample";
import { addSourceReviewTasks } from "../../shared/review-tasks";
const sample = async (page: import("@playwright/test").Page) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
};
test("B01 B02 B08 B11: mobile saving, simple thresholds, task meaning, reload and Hindi", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await sample(page);
  await page.getByText("Device settings", { exact: true }).click();
  const save = page.getByRole("checkbox", {
    name: "Save text and plan on this device",
  });
  await expect(save).not.toBeChecked();
  await save.check();
  await page.getByRole("button", { name: "Simple view", exact: true }).click();
  await expect(page.locator(".simple-step")).toContainText("7.5");
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.locator(".simple-step")).toContainText("75 percent");
  await page.getByRole("button", { name: "My checklist", exact: true }).click();
  const medical = page.locator(".checklist-item").filter({
    has: page.getByRole("heading", {
      name: "Request a medical exception only if applicable",
    }),
  });
  await expect(medical).toContainText("Only if this applies");
  await expect(medical).toContainText("70 percent to below 75 percent");
  const submit = page.locator(".checklist-item").filter({
    has: page.getByRole("heading", {
      name: "Submit the renewal application",
    }),
  });
  await expect(submit).toContainText("Deadline: 15 January 2027");
  await expect(submit).toContainText("Late applications");
  await page
    .getByRole("checkbox", { name: /Mark complete:/ })
    .first()
    .check();
  await page.reload();
  await page.getByRole("button", { name: "Restore saved workspace" }).click();
  await page.getByRole("button", { name: "My checklist", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: /Mark complete:/ }).first(),
  ).toBeChecked();
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await expect(page.locator(".task-status select").first()).toContainText(
    "शुरू नहीं किया",
  );
  await page.getByRole("button", { name: "दस्तावेज़", exact: true }).click();
  await expect(page.locator(".analysis-consent")).toContainText(
    "उत्पादों में सुधार",
  );
  await expect(
    page.getByRole("button", { name: "मेरी नवीनीकरण योजना बनाएँ" }),
  ).toBeDisabled();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth + 1,
    ),
  ).toBe(true);
});
test("B02 B10: optional status independent of action wording; draft asks about actual unresolved clause", async ({
  page,
}) => {
  const data = structuredClone(sampleAnalysis);
  const r = structuredClone(data.requirements[0]);
  r.id = "optional";
  r.title = pair("Progress report", "प्रगति रिपोर्ट");
  r.action = pair("Submit a progress report", "प्रगति रिपोर्ट जमा करें");
  r.explanation = pair("A suggestion", "एक सुझाव");
  r.obligation = "recommended";
  data.requirements.push(r);
  const docs = structuredClone(sampleDocuments);
  docs[0].pages[0].text +=
    "\nA signed report is recommended but is not mandatory.";
  const result = addSourceReviewTasks(data, docs);
  // Use original source quote in a legitimate review task to exercise draft rendering.
  result.requirements[result.requirements.length - 1].citations = [
    {
      passageId: "udaya-p2",
      quote: "Submitting a complete application does not guarantee renewal.",
    },
  ];
  result.missing.push(
    pair(
      "Some source clauses remain unresolved. Source-review tasks preserve the original wording; they do not certify completeness.",
      "स्थिति",
    ),
  );
  await page.route("**/api/analyse", (route) =>
    route.fulfill({
      json: {
        data: result,
        provenance: { mode: "live", model: "simulated-transport" },
      },
    }),
  );
  await sample(page);
  await page.getByRole("button", { name: "Documents", exact: true }).click();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await page.getByRole("button", { name: "My checklist", exact: true }).click();
  await expect(
    page.locator(".checklist-item").filter({
      has: page.getByRole("heading", {
        name: "Progress report",
        exact: true,
      }),
    }),
  ).toContainText("Optional suggestion");
  await page
    .getByRole("button", { name: "Prepare clarification draft" })
    .click();
  const draft = page.getByLabel("Edit your clarification message");
  await expect(draft).toContainText("Please explain how this clause applies");
  await expect(draft).not.toContainText("Source-review tasks preserve");
});
test("B06: rejected rebuild explicitly restores previous source, status and editable checklist", async ({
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
  await sample(page);
  await page.getByRole("button", { name: "My checklist", exact: true }).click();
  await page
    .getByRole("checkbox", { name: /Mark complete:/ })
    .first()
    .check();
  await page
    .getByRole("button", { name: "Compare update", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Explore the prewritten update" })
    .click();
  await page
    .getByRole("checkbox", { name: /I reviewed checklist impact/ })
    .check();
  await page
    .getByRole("button", { name: "Review documents and rebuild plan" })
    .click();
  await page.getByRole("checkbox", { name: /I reviewed the text/ }).check();
  await page.getByRole("button", { name: "Build my renewal plan" }).click();
  await expect(page.getByRole("alert")).toContainText("could not be verified");
  await page
    .getByRole("button", { name: "Return to earlier plan — may be superseded" })
    .click();
  await expect(
    page.getByRole("checkbox", { name: /Mark complete:/ }).first(),
  ).toBeChecked();
  await expect(page.locator(".checklist-item").first()).toContainText(
    "Check your academic record",
  );
  await page
    .getByRole("checkbox", { name: /Mark complete:/ })
    .first()
    .uncheck();
  await expect(
    page.getByRole("checkbox", { name: /Mark complete:/ }).first(),
  ).not.toBeChecked();
  await page.getByRole("button", { name: "Documents", exact: true }).click();
  await expect(page.locator(".review-document")).toHaveCount(1);
});

test("B07: Hindi essential path covers consent, requirements, questions, comparison, recovery and clear", async ({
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
  await sample(page);
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await page.getByRole("button", { name: "दस्तावेज़", exact: true }).click();
  await expect(
    page.getByRole("checkbox", { name: /मैंने पाठ जाँच लिया है/ }),
  ).toBeVisible();
  await expect(page.locator(".analysis-consent")).toContainText(
    "उत्पादों में सुधार",
  );
  await page.getByRole("button", { name: "आवश्यक शर्तें", exact: true }).click();
  await expect(page.locator(".requirement-card").first()).toContainText(
    "अगला कदम",
  );
  await page.getByRole("button", { name: "सवाल पूछें", exact: true }).click();
  await expect(
    page.getByRole("button", { name: "कौन से दस्तावेज़ चाहिए?", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "नई सूचना की तुलना", exact: true })
    .click();
  await page.getByRole("button", { name: "पहले से लिखा संशोधन देखें" }).click();
  await expect(
    page.getByRole("checkbox", { name: /मैंने नया पाठ जाँच लिया है/ }),
  ).toBeVisible();
  await page.getByRole("checkbox", { name: /मैंने कार्यसूची पर असर/ }).check();
  await page
    .getByRole("button", { name: "दस्तावेज़ जाँचें और नई योजना बनाएँ" })
    .click();
  await page.getByRole("checkbox", { name: /मैंने पाठ जाँच लिया है/ }).check();
  await page.getByRole("button", { name: "मेरी नवीनीकरण योजना बनाएँ" }).click();
  await expect(page.getByRole("alert")).toContainText("स्रोत से सत्यापित नहीं हुआ");
  await page
    .getByRole("button", { name: "पुरानी योजना पर लौटें — निर्देश बदल चुके हो सकते हैं" })
    .click();
  await expect(page.locator(".task-status select").first()).toContainText(
    "पूरा चिह्नित",
  );
  page.once("dialog", (d) => d.accept());
  await page
    .getByRole("button", { name: "कार्यस्थान साफ करें", exact: true })
    .first()
    .click();
  await expect(
    page.getByRole("button", { name: "दस्तावेज़ों का विश्लेषण करें", exact: true }),
  ).toBeVisible();
});
