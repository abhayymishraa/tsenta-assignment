import type { Page, Locator } from "playwright";
import { HumanBehavior } from "@/core/human-behavior";

// Shared field interaction logic used across all platforms
export class FieldActions {
  private page: Page;
  private human: HumanBehavior;

  constructor(page: Page, human: HumanBehavior) {
    this.page = page;
    this.human = human;
  }

  // Fill a text/email/tel/url input with human-like typing
  async fillInput(selector: string, value: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);
    await this.human.clearAndType(locator, value);
    await this.human.betweenFields();
  }

  // Select an option from a dropdown by value
  async selectDropdown(selector: string, value: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);
    await locator.selectOption(value);
    await this.human.betweenFields();
  }

  // Check a checkbox if not already checked
  async checkBox(selector: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);

    const checked = await locator.isChecked();
    if (!checked) {
      await this.human.hoverAndClick(locator);
    }
  }

  // Click a radio button by name and value
  async selectRadio(name: string, value: string): Promise<void> {
    const locator = this.page.locator(
      `input[name="${name}"][value="${value}"]`,
    );
    await this.human.scrollTo(locator);
    await this.human.hoverAndClick(locator);
    await this.human.betweenFields();
  }

  // Fill a date input
  async fillDate(selector: string, value: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);
    await locator.fill(value);
    await this.human.betweenFields();
  }

  // Fill a textarea with human-like typing
  async fillTextarea(selector: string, value: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);
    await this.human.clearAndType(locator, value);
    await this.human.betweenFields();
  }

  // Click a button or element
  async click(selector: string): Promise<void> {
    const locator = this.page.locator(selector);
    await this.human.scrollTo(locator);
    await this.human.hoverAndClick(locator);
  }

  // Wait for an element to be visible
  async waitFor(selector: string, timeout = 5000): Promise<void> {
    await this.page.locator(selector).waitFor({ state: "visible", timeout });
  }
}
