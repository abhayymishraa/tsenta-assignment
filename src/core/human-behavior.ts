import type { Page, Locator } from "playwright";

// Delay ranges for different action contexts
const DELAY = {
  BETWEEN_FIELDS: { min: 80, max: 250 },
  AFTER_CLICK: { min: 150, max: 400 },
  PAGE_TRANSITION: { min: 400, max: 900 },
  READING_PAUSE: { min: 250, max: 600 },
  PRE_SUBMIT: { min: 500, max: 1200 },
} as const;

// Typing speed varies by character type
const CHAR_DELAY = {
  LETTER: { min: 25, max: 65 },
  NUMBER: { min: 70, max: 110 },
  SPECIAL: { min: 90, max: 140 },
  SPACE: { min: 40, max: 80 },
} as const;

function random(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getCharDelay(char: string): number {
  if (/[a-zA-Z]/.test(char))
    return random(CHAR_DELAY.LETTER.min, CHAR_DELAY.LETTER.max);
  if (/[0-9]/.test(char))
    return random(CHAR_DELAY.NUMBER.min, CHAR_DELAY.NUMBER.max);
  if (char === " ") return random(CHAR_DELAY.SPACE.min, CHAR_DELAY.SPACE.max);
  return random(CHAR_DELAY.SPECIAL.min, CHAR_DELAY.SPECIAL.max);
}

export class HumanBehavior {
  private page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // Random delay between min/max ms
  async delay(min: number, max: number): Promise<void> {
    await this.page.waitForTimeout(random(min, max));
  }

  async betweenFields(): Promise<void> {
    await this.delay(DELAY.BETWEEN_FIELDS.min, DELAY.BETWEEN_FIELDS.max);
  }

  async afterClick(): Promise<void> {
    await this.delay(DELAY.AFTER_CLICK.min, DELAY.AFTER_CLICK.max);
  }

  async pageTransition(): Promise<void> {
    await this.delay(DELAY.PAGE_TRANSITION.min, DELAY.PAGE_TRANSITION.max);
  }

  async readingPause(): Promise<void> {
    await this.delay(DELAY.READING_PAUSE.min, DELAY.READING_PAUSE.max);
  }

  async preSubmit(): Promise<void> {
    await this.delay(DELAY.PRE_SUBMIT.min, DELAY.PRE_SUBMIT.max);
  }

  // Type text with variable speed per character
  async type(locator: Locator, text: string): Promise<void> {
    await locator.click();
    await this.delay(50, 120);

    for (const char of text) {
      await this.page.keyboard.type(char, { delay: getCharDelay(char) });
    }
  }

  // Clear field then type with human-like speed
  async clearAndType(locator: Locator, text: string): Promise<void> {
    await locator.click({ clickCount: 3 });
    await this.delay(30, 80);
    await this.page.keyboard.press("Backspace");
    await this.delay(50, 100);
    await this.type(locator, text);
  }

  // Hover before clicking for natural mouse movement
  async hoverAndClick(locator: Locator): Promise<void> {
    await locator.hover();
    await this.delay(50, 150);
    await locator.click();
    await this.afterClick();
  }

  // Scroll element into view naturally
  async scrollTo(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await this.delay(100, 250);
  }
}
