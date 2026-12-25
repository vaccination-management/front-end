import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests drive the real app in Chrome against a running frontend and backend.
 * Start both first (`npm run dev` or `npm run build && npm run start`, plus the Spring Boot API),
 * then run `npm run test:e2e`. E2E_BASE_URL points the tests at another address.
 */
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: process.env.CI ? 1 : 2,
  retries: process.env.CI ? 1 : 0,
  reporter: [["list"]],
  use: {
    baseURL,
    locale: "vi-VN",
    timezoneId: "Asia/Ho_Chi_Minh",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // The installed Chrome, so no separate browser download is needed.
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
  ],
});
