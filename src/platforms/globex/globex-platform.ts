import type { Page } from "playwright";
import type { UserProfile } from "@/types";
import { env } from "@/env";
import { BasePlatform } from "@/platforms/base-platform";
import type { PlatformDeps } from "@/platforms/base-platform";
import { GLOBEX } from "@/platforms/globex/globex-selectors";
import { GLOBEX_MAPPINGS } from "@/platforms/field-mappings";

export class GlobexPlatform extends BasePlatform {
  constructor(page: Page, profile: UserProfile, deps?: PlatformDeps) {
    super(page, profile, "globex", deps);
  }

  get platformName(): string {
    return "globex";
  }

  protected async fillPersonalInfo(): Promise<void> {
    this.log.startStep("contact-details");

    await this.expandSection("contact");

    await this.fields.fillInput(GLOBEX.firstName, this.profile.firstName);
    await this.fields.fillInput(GLOBEX.lastName, this.profile.lastName);
    await this.fields.fillInput(GLOBEX.email, this.profile.email);
    await this.fields.fillInput(GLOBEX.phone, this.profile.phone);

    // Globex uses "city" instead of "location", extract city from profile
    const city = this.profile.location.split(",")[0].trim();
    await this.fields.fillInput(GLOBEX.city, city);

    if (this.profile.linkedIn) {
      await this.fields.fillInput(GLOBEX.linkedIn, this.profile.linkedIn);
    }
    if (this.profile.portfolio) {
      await this.fields.fillInput(GLOBEX.website, this.profile.portfolio);
    }

    this.log.endStep("contact-details");
  }

  protected async fillExperience(): Promise<void> {
    this.log.startStep("qualifications");

    await this.expandSection("qualifications");

    await this.fileUpload.upload(GLOBEX.resume, env.RESUME_PATH);
    await this.human.betweenFields();

    const experience = await this.resolveMapping(
      "experience",
      this.profile.experienceLevel,
    );
    await this.fields.selectDropdown(GLOBEX.experience, experience);

    const education = await this.resolveMapping(
      "education",
      this.profile.education,
    );
    await this.fields.selectDropdown(GLOBEX.degree, education);

    await this.fillSchoolTypeahead();
    await this.selectSkillChips();

    this.log.endStep("qualifications");
  }

  protected async fillAdditionalQuestions(): Promise<void> {
    this.log.startStep("additional-info");

    await this.expandSection("additional");

    if (this.profile.workAuthorized) {
      await this.activateToggle(GLOBEX.workAuthToggle);

      if (this.profile.requiresVisa) {
        await this.page
          .locator(GLOBEX.visaBlock)
          .waitFor({ state: "visible", timeout: 3000 });
        await this.activateToggle(GLOBEX.visaToggle);
      }
    }

    await this.fields.fillDate(
      GLOBEX.startDate,
      this.profile.earliestStartDate,
    );
    await this.setSalarySlider();

    const referral = await this.resolveMapping(
      "referral",
      this.profile.referralSource,
    );
    await this.fields.selectDropdown(GLOBEX.source, referral);

    await this.fields.fillTextarea(GLOBEX.motivation, this.profile.coverLetter);

    this.log.endStep("additional-info");
  }

  protected async submitForm(): Promise<string> {
    this.log.startStep("submit");

    await this.fields.checkBox(GLOBEX.consent);
    await this.human.preSubmit();

    await this.fields.click(GLOBEX.submitButton);

    await this.page
      .locator(GLOBEX.confirmation)
      .waitFor({ state: "visible", timeout: 10000 });
    await this.human.pageTransition();

    const refNumber = await this.page
      .locator(GLOBEX.referenceNumber)
      .textContent();
    this.log.endStep("submit");

    return refNumber ?? "";
  }

  // -- Private helpers --

  // Resolve mapping through AI field mapper if available, else static
  private async resolveMapping(
    category: string,
    profileValue: string,
  ): Promise<string> {
    if (this.fieldMapper) {
      const mapped = await this.fieldMapper.mapValue(category, profileValue);
      if (mapped) return mapped;
    }

    const staticMap = GLOBEX_MAPPINGS[category as keyof typeof GLOBEX_MAPPINGS];
    return (staticMap as Record<string, string>)[profileValue] ?? profileValue;
  }

  private async expandSection(section: string): Promise<void> {
    const header = this.page.locator(GLOBEX.sectionHeader(section));
    const body = this.page.locator(GLOBEX.sectionBody(section));

    const isOpen = await body.evaluate((el) => el.classList.contains("open"));
    if (!isOpen) {
      await this.human.hoverAndClick(header);
      await this.human.pageTransition();
    }
  }

  private async activateToggle(selector: string): Promise<void> {
    const toggle = this.page.locator(selector);
    const isActive = await toggle.evaluate((el) =>
      el.classList.contains("active"),
    );

    if (!isActive) {
      await this.human.hoverAndClick(toggle);
      await this.human.afterClick();
    }
  }

  private async fillSchoolTypeahead(): Promise<void> {
    await this.typeahead.fill({
      inputSelector: GLOBEX.school,
      dropdownSelector: `${GLOBEX.schoolResults}.open`,
      itemSelector: GLOBEX.schoolResultItem,
      searchText: this.profile.school,
      spinnerSelector: `${GLOBEX.schoolSpinner}.loading`,
    });
  }

  private async selectSkillChips(): Promise<void> {
    for (const skill of this.profile.skills) {
      const mapped = GLOBEX_MAPPINGS.skills[skill];
      if (!mapped) continue;

      const chip = this.page.locator(GLOBEX.skillChip(mapped));
      const isSelected = await chip.evaluate((el) =>
        el.classList.contains("selected"),
      );

      if (!isSelected) {
        await this.human.hoverAndClick(chip);
        await this.human.delay(50, 150);
      }
    }
  }

  private async setSalarySlider(): Promise<void> {
    if (!this.profile.salaryExpectation) return;

    const salary = parseInt(this.profile.salaryExpectation, 10);
    const clamped = Math.max(30000, Math.min(200000, salary));
    const stepped = Math.round(clamped / 5000) * 5000;

    await this.page.locator(GLOBEX.salary).fill(String(stepped));
    await this.page.locator(GLOBEX.salary).dispatchEvent("input");
    await this.human.betweenFields();
  }
}
