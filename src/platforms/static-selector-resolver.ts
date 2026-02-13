import type { Page, Locator } from "playwright";
import type { ISelectorResolver } from "@/interfaces";
import type { ICache } from "@/interfaces";

// Default implementation that uses selectors as-is.
// Tracks failures for future self-healing integration.
export class StaticSelectorResolver implements ISelectorResolver {
  private cache: ICache;
  private failures: Map<string, number> = new Map();

  constructor(cache: ICache) {
    this.cache = cache;
  }

  async resolve(page: Page, selector: string): Promise<Locator> {
    // Check if a healed selector exists in cache
    const healed = await this.cache.get(`selector:${selector}`);
    const effectiveSelector = healed ?? selector;

    return page.locator(effectiveSelector);
  }

  reportFailure(selector: string, error: Error): void {
    const count = (this.failures.get(selector) ?? 0) + 1;
    this.failures.set(selector, count);
  }

  reportSuccess(selector: string): void {
    // Clear failure count on success
    this.failures.delete(selector);
  }

  // Useful for diagnostics and future AI self-healing
  getFailureStats(): Map<string, number> {
    return new Map(this.failures);
  }
}
