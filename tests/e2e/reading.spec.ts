import { test, expect } from "@playwright/test";

test("simple reading keeps exceptions and warnings; speech stops on language change", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const synth = Object.assign(new EventTarget(), {
      getVoices: () => [
        { lang: "en-IN", localService: true, name: "Test English" },
      ],
      cancel: () => {
        document.documentElement.dataset.speechCancelled = "yes";
      },
      speak: (u: { text: string; lang: string }) => {
        document.documentElement.dataset.spokenText = u.text;
        document.documentElement.dataset.spokenLang = u.lang;
      },
    });
    Object.defineProperty(window, "speechSynthesis", { value: synth });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {
        text: string;
        constructor(text: string) {
          this.text = text;
        }
      },
    });
  });
  await page.goto("/");
  await page
    .getByRole("button", { name: "Explore the fictional sample" })
    .click();
  await page
    .getByRole("button", { name: "Read summary aloud", exact: true })
    .click();
  await expect(
    page.getByRole("button", { name: "Stop reading", exact: true }),
  ).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute(
    "data-spoken-lang",
    "en-IN",
  );
  await page.getByRole("button", { name: "Simple view", exact: true }).click();
  await expect(page.locator(".fact-grid")).toBeHidden();
  await expect(page.locator(".simple-step")).toContainText(
    "CGPA AND attendance are both required",
  );
  await expect(page.locator(".simple-step .attention-card")).toBeVisible();
  await page
    .getByRole("button", { name: "Read this step aloud", exact: true })
    .click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-spoken-text",
    /7\.5/,
  );
  await page.getByRole("button", { name: "Next step", exact: true }).click();
  await expect(page.locator(".simple-step")).toContainText("2 / 6");
  await page.getByRole("button", { name: "हिन्दी", exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-speech-cancelled",
    "yes",
  );
  await expect(
    page.getByRole("button", { name: "यह कदम सुनें", exact: true }),
  ).toBeDisabled();
  await expect(
    page.getByText("इस उपकरण पर इस भाषा की आवाज़ उपलब्ध नहीं है।"),
  ).toBeVisible();
  await page.getByRole("button", { name: "English", exact: true }).click();
  await page.getByText(/Source review ·/).click();
  await expect(page.locator(".source-review[open]")).toContainText(
    "not proof of complete",
  );
});
