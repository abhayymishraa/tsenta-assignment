import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  retries: 1,
  workers: 1,
  reporter: "list",
  timeout: 120_000,

  use: {
    baseURL: "http://localhost:3939",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },

  projects: [
    {
      name: "unit",
      testMatch: /unit\/.*.test\.ts/,
    },
    {
      name: "integration",
      testMatch: /integration\/.*.test\.ts/,
    },
  ],

  webServer: {
    command: "npm run serve",
    url: "http://localhost:3939",
    reuseExistingServer: true,
  },
});
