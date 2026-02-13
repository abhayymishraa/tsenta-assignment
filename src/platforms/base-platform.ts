import type { Page } from "playwright";
import type { UserProfile, ApplicationResult } from "@/types";
import type { IFieldMapper } from "@/interfaces/field-mapper";
import type { ISelectorResolver } from "@/interfaces/selector-resolver";
import type { IFallbackStrategy, FallbackContext } from "@/interfaces/fallback";
import type { ICache } from "@/interfaces/cache";
import { HumanBehavior } from "@/core/human-behavior";
import { Logger } from "@/core/logger";
import { FieldActions } from "@/actions/field-actions";
import { TypeaheadHandler } from "@/actions/typeahead-handler";
import { FileUploadHandler } from "@/actions/file-upload-handler";
import { MemoryCache } from "@/cache";
import { StaticSelectorResolver } from "@/platforms/static-selector-resolver";
import { DefaultFallbackStrategy } from "@/platforms/default-fallback";

// Optional dependencies that can be swapped for AI-powered implementations
export interface PlatformDeps {
  fieldMapper?: IFieldMapper;
  selectorResolver?: ISelectorResolver;
  fallbackStrategy?: IFallbackStrategy;
  cache?: ICache;
}

// Base class for all platform-specific automation implementations.
// Accepts optional AI-ready dependencies via PlatformDeps.
export abstract class BasePlatform {
  protected page: Page;
  protected profile: UserProfile;
  protected human: HumanBehavior;
  protected log: Logger;
  protected fields: FieldActions;
  protected typeahead: TypeaheadHandler;
  protected fileUpload: FileUploadHandler;

  protected fieldMapper?: IFieldMapper;
  protected selectorResolver: ISelectorResolver;
  protected fallback: IFallbackStrategy;
  protected cache: ICache;

  constructor(
    page: Page,
    profile: UserProfile,
    platformName: string,
    deps?: PlatformDeps,
  ) {
    this.page = page;
    this.profile = profile;
    this.human = new HumanBehavior(page);
    this.log = new Logger(platformName);
    this.fields = new FieldActions(page, this.human);
    this.typeahead = new TypeaheadHandler(page, this.human);
    this.fileUpload = new FileUploadHandler(page);

    this.cache = deps?.cache ?? new MemoryCache();
    this.fieldMapper = deps?.fieldMapper;
    this.selectorResolver =
      deps?.selectorResolver ?? new StaticSelectorResolver(this.cache);
    this.fallback = deps?.fallbackStrategy ?? new DefaultFallbackStrategy();
  }

  abstract get platformName(): string;

  protected abstract fillPersonalInfo(): Promise<void>;
  protected abstract fillExperience(): Promise<void>;
  protected abstract fillAdditionalQuestions(): Promise<void>;
  protected abstract submitForm(): Promise<string>;

  // Main entry point with retry/fallback wrapper
  async apply(): Promise<ApplicationResult> {
    const startTime = Date.now();

    try {
      this.log.startStep("application");
      await this.human.readingPause();

      await this.runStep("01-personal-info", () => this.fillPersonalInfo());
      await this.runStep("02-experience", () => this.fillExperience());
      await this.runStep("03-additional", () => this.fillAdditionalQuestions());

      const confirmationId = await this.runStep("04-submit", () =>
        this.submitForm(),
      );

      this.log.endStep("application");

      return {
        success: true,
        confirmationId: confirmationId ?? undefined,
        durationMs: Date.now() - startTime,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error("application", message);

      const screenshotPath = await this.log.screenshot(this.page, "error");

      return {
        success: false,
        error: message,
        screenshotPath,
        durationMs: Date.now() - startTime,
      };
    }
  }

  // Wraps each step with logging, screenshots, and error capture
  private async runStep<T>(name: string, fn: () => Promise<T>): Promise<T> {
    this.log.startStep(name);

    try {
      const result = await fn();
      await this.log.screenshot(this.page, name);
      this.log.endStep(name);
      return result;
    } catch (error) {
      await this.log.screenshot(this.page, `${name}-ERROR`);
      this.log.endStep(name);
      throw error;
    }
  }

  // Execute an action with fallback/retry logic
  protected async withFallback<T>(
    action: string,
    selector: string,
    fn: () => Promise<T>,
  ): Promise<T> {
    let lastError: Error | undefined;

    for (let attempt = 1; attempt <= this.fallback.maxAttempts; attempt++) {
      try {
        const result = await fn();
        this.selectorResolver.reportSuccess(selector);
        return result;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));
        this.selectorResolver.reportFailure(selector, lastError);

        const context: FallbackContext = {
          action,
          selector,
          error: lastError,
          attemptNumber: attempt,
        };

        const decision = await this.fallback.decide(context);

        if (decision.strategy === "abort") break;
        if (decision.strategy === "skip") return undefined as T;

        if (decision.waitMs) {
          await this.page.waitForTimeout(decision.waitMs);
        }

        this.log.warn(
          action,
          `Retry ${attempt}/${this.fallback.maxAttempts}: ${selector}`,
        );
      }
    }

    throw lastError ?? new Error(`Action failed: ${action}`);
  }
}
