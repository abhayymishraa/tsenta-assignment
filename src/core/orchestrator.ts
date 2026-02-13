import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import type { BrowserContext } from "playwright";
import type { UserProfile, ApplicationResult } from "@/types";
import type { PlatformDeps } from "@/platforms/base-platform";
import { env } from "@/env";
import { BROWSER_CONFIG } from "@/constants";
import { detectPlatform } from "@/core/platform-detector";
import { createPlatform } from "@/platforms";
import { Logger } from "@/core/logger";

// Orchestrates the full automation flow: browser launch, platform detection,
// form filling, and cleanup. Supports trace recording and AI-ready deps.
export class ApplicationOrchestrator {
  private profile: UserProfile;
  private log: Logger;
  private deps?: PlatformDeps;

  constructor(profile: UserProfile, deps?: PlatformDeps) {
    this.profile = profile;
    this.deps = deps;
    this.log = new Logger("orchestrator");
  }

  async applyToJob(url: string): Promise<ApplicationResult> {
    const startTime = Date.now();
    const browser = await chromium.launch({ headless: env.HEADLESS });
    let context: BrowserContext | undefined;

    try {
      context = await browser.newContext({
        viewport: BROWSER_CONFIG.viewport,
        userAgent: BROWSER_CONFIG.userAgent,
      });

      if (env.ENABLE_TRACING) {
        await context.tracing.start({ screenshots: true, snapshots: true });
      }

      const page = await context.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded" });

      const platformType = detectPlatform(url);
      this.log.info("detection", `Detected platform: ${platformType}`);

      const platform = createPlatform(
        platformType,
        page,
        this.profile,
        this.deps,
      );
      const result = await platform.apply();

      await this.saveTrace(context, platformType);

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error("orchestrator", message);

      // Save trace on failure too -- most useful for post-mortem debugging
      await this.saveTrace(context, "error");

      return {
        success: false,
        error: message,
        durationMs: Date.now() - startTime,
      };
    } finally {
      await browser.close();
    }
  }

  private async saveTrace(
    context: BrowserContext | undefined,
    label: string,
  ): Promise<void> {
    if (!env.ENABLE_TRACING || !context) return;

    try {
      mkdirSync(env.TRACES_DIR, { recursive: true });
      const tracePath = `${env.TRACES_DIR}/${label}-${Date.now()}.zip`;
      await context.tracing.stop({ path: tracePath });
      this.log.info("tracing", `Trace saved: ${tracePath}`);
    } catch {
      this.log.warn("tracing", "Failed to save trace");
    }
  }
}
