import type { Page, Locator } from "playwright";

// Contract for resolving CSS selectors to page elements.
// Static implementation returns selectors as-is. Self-healing implementation
// would try alternative selectors and cache working ones.

export interface ISelectorResolver {
  // Resolve a selector to a Locator, with optional fallback strategies
  resolve(page: Page, selector: string): Promise<Locator>;

  // Report a selector that failed so the resolver can learn
  reportFailure(selector: string, error: Error): void;

  // Report a selector that succeeded so the resolver can cache it
  reportSuccess(selector: string): void;
}
