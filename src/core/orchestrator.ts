import { chromium } from "playwright";
import type { UserProfile, ApplicationResult } from "@/types";
import type { PlatformDeps } from "@/platforms/base-platform";
import { env } from "@/env";
import { BROWSER_CONFIG } from "@/constants";
import { detectPlatform } from "@/core/platform-detector";
import { createPlatform } from "@/platforms";
import { Logger } from "@/core/logger";

// Orchestrates the full automation flow: browser launch, platform detection,
// form filling, and cleanup. Accepts optional AI-ready dependencies.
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

    try {
      const context = await browser.newContext({
        viewport: BROWSER_CONFIG.viewport,
        userAgent: BROWSER_CONFIG.userAgent,
      });

      const page = await context.newPage();
      await page.goto(url, { waitUntil: "domcontentloaded" });

      const platformType = detectPlatform(url);
      this.log.info("detection", `Detected platform: ${platformType}`);

      // Pass AI deps through to the platform
      const platform = createPlatform(platformType, page, this.profile, this.deps);
      const result = await platform.apply();

      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error("orchestrator", message);

      return {
        success: false,
        error: message,
        durationMs: Date.now() - startTime,
      };
    } finally {
      await browser.close();
    } 
  }
}
