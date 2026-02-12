import type { Page } from "playwright";
import type { UserProfile, ApplicationResult } from "@/types";
import { HumanBehavior } from "@/core/human-behavior";
import { Logger } from "@/core/logger";
import { FieldActions } from "@/actions/field-actions";
import { TypeaheadHandler } from "@/actions/typeahead-handler";
import { FileUploadHandler } from "@/actions/file-upload-handler";

// Base class for all platform-specific automation implementations.
// Each platform extends this and implements the abstract methods.
export abstract class BasePlatform {
  protected page: Page;
  protected profile: UserProfile;
  protected human: HumanBehavior;
  protected log: Logger;
  protected fields: FieldActions;
  protected typeahead: TypeaheadHandler;
  protected fileUpload: FileUploadHandler;

  constructor(page: Page, profile: UserProfile, platformName: string) {
    this.page = page;
    this.profile = profile;
    this.human = new HumanBehavior(page);
    this.log = new Logger(platformName);
    this.fields = new FieldActions(page, this.human);
    this.typeahead = new TypeaheadHandler(page, this.human);
    this.fileUpload = new FileUploadHandler(page);
  }

  // Platform identifier for logging and detection
  abstract get platformName(): string;

  // Each platform implements its own form-filling flow
  protected abstract fillPersonalInfo(): Promise<void>;
  protected abstract fillExperience(): Promise<void>;
  protected abstract fillAdditionalQuestions(): Promise<void>;
  protected abstract submitForm(): Promise<string>;

  // Main entry point: orchestrates the full application flow
  async apply(): Promise<ApplicationResult> {
    const startTime = Date.now();

    try {
      this.log.startStep("application");
      await this.human.readingPause();

      await this.fillPersonalInfo();
      await this.fillExperience();
      await this.fillAdditionalQuestions();

      const confirmationId = await this.submitForm();

      this.log.endStep("application");

      return {
        success: true,
        confirmationId,
        durationMs: Date.now() - startTime,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.log.error("application", message);

      const screenshotPath = await this.log
        .screenshot(this.page, "error")
        .catch(() => undefined);

      return {
        success: false,
        error: message,
        screenshotPath,
        durationMs: Date.now() - startTime,
      };
    }
  }
}
