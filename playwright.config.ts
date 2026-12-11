import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 90000,
  expect: { timeout: 15000 },
  use: {
    baseURL: process.env.APP_URL || "http://127.0.0.1:5173",
    browserName: "chromium",
    headless: true,
  },
  reporter: [["list"], ["json", { outputFile: "test-results/results.json" }]],
});
