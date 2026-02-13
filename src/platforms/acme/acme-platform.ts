import type { Page } from "playwright";
import type { UserProfile } from "@/types";
import { env } from "@/env";
import { BasePlatform } from "@/platforms/base-platform";
import type { PlatformDeps } from "@/platforms/base-platform";
import { ACME } from "@/platforms/acme/acme-selectors";
import { ACME_MAPPINGS } from "@/platforms/field-mappings";

export class AcmePlatform extends BasePlatform {
  constructor(page: Page, profile: UserProfile, deps?: PlatformDeps) {
    super(page, profile, "acme", deps);
  }

  get platformName(): string {
    return "acme";
  }

  protected async fillPersonalInfo(): Promise<void> {
    this.log.startStep("personal-info");

    await this.fields.fillInput(ACME.firstName, this.profile.firstName);
    await this.fields.fillInput(ACME.lastName, this.profile.lastName);
    await this.fields.fillInput(ACME.email, this.profile.email);
    await this.fields.fillInput(ACME.phone, this.profile.phone);
    await this.fields.fillInput(ACME.location, this.profile.location);

    if (this.profile.linkedIn) {
      await this.fields.fillInput(ACME.linkedIn, this.profile.linkedIn);
    }
    if (this.profile.portfolio) {
      await this.fields.fillInput(ACME.portfolio, this.profile.portfolio);
    }

    await this.navigateNext(1);
    this.log.endStep("personal-info");
  }

  protected async fillExperience(): Promise<void> {
    this.log.startStep("experience");

    await this.fileUpload.upload(ACME.resume, env.RESUME_PATH);
    await this.human.betweenFields();

    const experience = await this.resolveMapping(
      "experience",
      this.profile.experienceLevel,
    );
    await this.fields.selectDropdown(ACME.experienceLevel, experience);

    const education = await this.resolveMapping(
      "education",
      this.profile.education,
    );
    await this.fields.selectDropdown(ACME.education, education);

    await this.fillSchoolTypeahead();
    await this.selectSkills();

    await this.navigateNext(2);
    this.log.endStep("experience");
  }

  protected async fillAdditionalQuestions(): Promise<void> {
    this.log.startStep("additional-questions");

    const authValue = this.profile.workAuthorized ? "yes" : "no";
    await this.fields.selectRadio("workAuth", authValue);

    // Visa sponsorship appears when workAuth is "yes"
    if (this.profile.workAuthorized) {
      await this.fields.waitFor(ACME.visaSponsorshipGroup);
      const visaValue = this.profile.requiresVisa ? "yes" : "no";
      await this.fields.selectRadio("visaSponsorship", visaValue);
    }

    await this.fields.fillDate(ACME.startDate, this.profile.earliestStartDate);

    if (this.profile.salaryExpectation) {
      await this.fields.fillInput(
        ACME.salaryExpectation,
        this.profile.salaryExpectation,
      );
    }

    const referral = await this.resolveMapping(
      "referral",
      this.profile.referralSource,
    );
    await this.fields.selectDropdown(ACME.referral, referral);

    await this.fields.fillTextarea(ACME.coverLetter, this.profile.coverLetter);

    await this.navigateNext(3);
    this.log.endStep("additional-questions");
  }

  protected async submitForm(): Promise<string> {
    this.log.startStep("submit");

    await this.fields.checkBox(ACME.termsCheckbox);
    await this.human.preSubmit();

    await this.fields.click(ACME.submitButton);

    await this.page
      .locator(ACME.successPage)
      .waitFor({ state: "visible", timeout: 10000 });
    await this.human.pageTransition();

    const confirmationId = await this.page
      .locator(ACME.confirmationId)
      .textContent();
    this.log.endStep("submit");

    return confirmationId ?? "";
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

    const staticMap = ACME_MAPPINGS[category as keyof typeof ACME_MAPPINGS];
    return (staticMap as Record<string, string>)[profileValue] ?? profileValue;
  }

  private async fillSchoolTypeahead(): Promise<void> {
    await this.typeahead.fill({
      inputSelector: ACME.school,
      dropdownSelector: ACME.schoolDropdown,
      itemSelector: ACME.schoolDropdownItem,
      searchText: this.profile.school,
    });
  }

  private async selectSkills(): Promise<void> {
    for (const skill of this.profile.skills) {
      const mapped = ACME_MAPPINGS.skills[skill];
      if (!mapped) continue;

      await this.fields.checkBox(ACME.skillCheckbox(mapped));
      await this.human.delay(50, 150);
    }
  }

  private async navigateNext(step: number): Promise<void> {
    await this.fields.click(ACME.continueButton(step));
    await this.human.pageTransition();
  }
}
