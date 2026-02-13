// Centralized environment variable access.
// All env reads go through this file for a single source of truth.

export const env = {
  BASE_URL: process.env.BASE_URL ?? "http://localhost:3939",
  HEADLESS: process.env.HEADLESS === "true",
  RESUME_PATH: process.env.RESUME_PATH ?? "fixtures/sample-resume.pdf",
  SCREENSHOT_DIR: process.env.SCREENSHOT_DIR ?? "screenshots",
  TRACES_DIR: process.env.TRACES_DIR ?? "traces",
  ENABLE_SCREENSHOTS: process.env.ENABLE_SCREENSHOTS !== "false",
  ENABLE_TRACING: process.env.ENABLE_TRACING !== "false",
} as const;
