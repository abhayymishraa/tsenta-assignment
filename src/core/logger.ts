import type { Page } from "playwright";
import { env } from "@/env";
import { mkdirSync } from "node:fs";

type LogLevel = "info" | "warn" | "error" | "debug";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  platform: string;
  step: string;
  message: string;
  durationMs?: number;
}

export class Logger {
  private platform: string;
  private stepTimers = new Map<string, number>();
  private runDir: string;

  constructor(platform: string) {
    this.platform = platform;

    // Per-platform screenshot folder with run timestamp
    const timestamp = new Date()
      .toISOString()
      .replace(/[:.]/g, "-")
      .slice(0, 19);
    this.runDir = `${env.SCREENSHOT_DIR}/${platform}-${timestamp}`;
  }

  info(step: string, message: string): void {
    this.log("info", step, message);
  }

  warn(step: string, message: string): void {
    this.log("warn", step, message);
  }

  error(step: string, message: string): void {
    this.log("error", step, message);
  }

  debug(step: string, message: string): void {
    this.log("debug", step, message);
  }

  startStep(step: string): void {
    this.stepTimers.set(step, Date.now());
    this.info(step, "Started");
  }

  endStep(step: string): number {
    const start = this.stepTimers.get(step);
    if (!start) return 0;

    const duration = Date.now() - start;
    this.stepTimers.delete(step);
    this.info(step, `Completed in ${duration}ms`);
    return duration;
  }

  // Take a screenshot into the per-platform run folder
  async screenshot(page: Page, name: string): Promise<string | undefined> {
    if (!env.ENABLE_SCREENSHOTS) return undefined;

    mkdirSync(this.runDir, { recursive: true });
    const path = `${this.runDir}/${name}.png`;

    try {
      await page.screenshot({ path, fullPage: true });
      this.debug("screenshot", `Captured: ${path}`);
      return path;
    } catch {
      this.warn("screenshot", `Failed to capture: ${name}`);
      return undefined;
    }
  }

  private log(level: LogLevel, step: string, message: string): void {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      platform: this.platform,
      step,
      message,
    };

    const prefix = `[${entry.timestamp}] [${level.toUpperCase()}] [${this.platform}]`;
    const formatted = `${prefix} [${step}] ${message}`;

    switch (level) {
      case "error":
        console.error(formatted);
        break;
      case "warn":
        console.warn(formatted);
        break;
      default:
        console.log(formatted);
    }
  }
}
