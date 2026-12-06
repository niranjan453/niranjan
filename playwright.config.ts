import { defineConfig, devices } from "@playwright/test";
import { testEnvironment } from "./tests/fixture";

const url = "http://localhost:3100";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  workers: 2,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL: url, trace: "retain-on-failure" },
  projects: process.env.PLAYWRIGHT_LOCAL_BROWSERS === "1" || process.env.PLAYWRIGHT_LOCAL_BROWSERS === "all"
    ? [
        { name: "Chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
        { name: "Edge", use: { ...devices["Desktop Edge"], channel: "msedge" } },
        ...(process.env.PLAYWRIGHT_LOCAL_BROWSERS === "all" ? [
          { name: "Firefox", use: { ...devices["Desktop Firefox"] } },
          { name: "WebKit", use: { ...devices["Desktop Safari"] } },
        ] : []),
      ]
    : [
        { name: "Chromium", use: { ...devices["Desktop Chrome"] } },
        { name: "Firefox", use: { ...devices["Desktop Firefox"] } },
        { name: "WebKit", use: { ...devices["Desktop Safari"] } },
      ],
  webServer: {
    command: "pnpm start --port 3100",
    url,
    timeout: 90_000,
    env: { ...testEnvironment, NEXT_PUBLIC_SITE_URL: url },
  },
});
