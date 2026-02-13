import type { Page } from "playwright";
import { HumanBehavior } from "@/core/human-behavior";

interface TypeaheadConfig {
  inputSelector: string;
  dropdownSelector: string;
  itemSelector: string;
  searchText: string;
  // Async typeaheads have a loading spinner
  spinnerSelector?: string;
}

// Handles both sync (Acme) and async (Globex) typeahead fields
export class TypeaheadHandler {
  private page: Page;
  private human: HumanBehavior;

  constructor(page: Page, human: HumanBehavior) {
    this.page = page;
    this.human = human;
  }

  async fill(config: TypeaheadConfig): Promise<void> {
    const input = this.page.locator(config.inputSelector);
    await this.human.scrollTo(input);

    // Clear existing value and type search query
    await input.click({ clickCount: 3 });
    await this.page.keyboard.press("Backspace");
    await this.human.delay(50, 100);

    // Type partial text to trigger suggestions
    const query = this.getSearchQuery(config.searchText);
    await this.human.type(input, query);

    // Wait for spinner to finish if async
    if (config.spinnerSelector) {
      await this.waitForSpinner(config.spinnerSelector);
    }

    // Wait for dropdown to appear and select matching item
    await this.page
      .locator(config.dropdownSelector)
      .waitFor({ state: "visible", timeout: 5000 });
    await this.human.delay(100, 250);

    await this.selectMatch(config);
  }

  // Use first few characters to trigger search
  private getSearchQuery(fullText: string): string {
    const words = fullText.split(" ");
    return words[0].length >= 3 ? words[0].slice(0, 4) : fullText.slice(0, 5);
  }

  private async waitForSpinner(selector: string): Promise<void> {
    // Wait for spinner to appear then disappear
    try {
      await this.page
        .locator(selector)
        .waitFor({ state: "visible", timeout: 1000 });
    } catch {
      // Spinner may have already appeared and gone
    }
    await this.page
      .locator(selector)
      .waitFor({ state: "hidden", timeout: 5000 });
    await this.human.delay(100, 200);
  }

  private async selectMatch(config: TypeaheadConfig): Promise<void> {
    const items = this.page.locator(config.itemSelector);
    const count = await items.count();

    // Find the best matching item
    for (let i = 0; i < count; i++) {
      const text = await items.nth(i).textContent();
      if (text?.toLowerCase().includes(config.searchText.toLowerCase())) {
        await this.human.hoverAndClick(items.nth(i));
        return;
      }
    }

    // Fallback: click first item if no exact match
    if (count > 0) {
      await this.human.hoverAndClick(items.first());
    }
  }
}
