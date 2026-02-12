import type { Page } from "playwright";
import { env } from "@/env";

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

  constructor(platform: string) {
    this.platform = platform;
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

  // Start timing a step
  startStep(step: string): void {
    this.stepTimers.set(step, Date.now());
    this.info(step, "Started");
  }

  // End timing and log duration
  endStep(step: string): number {
    const start = this.stepTimers.get(step);
    if (!start) return 0;

    const duration = Date.now() - start;
    this.stepTimers.delete(step);
    this.info(step, `Completed in ${duration}ms`);
    return duration;
  }

  // Take a screenshot for debugging
  async screenshot(page: Page, name: string): Promise<string> {
    const path = `${env.SCREENSHOT_DIR}/${this.platform}-${name}-${Date.now()}.png`;
    await page.screenshot({ path, fullPage: true }).catch(() => {
      this.warn("screenshot", `Failed to capture: ${name}`);
    });
    return path;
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
