// Contract for fallback/retry strategies when an automation action fails.
// Default implementation retries with backoff. AI implementation would
// analyze the DOM and decide on an alternative approach.

export interface FallbackContext {
  action: string;
  selector: string;
  error: Error;
  attemptNumber: number;
}

export interface FallbackDecision {
  strategy: "retry" | "skip" | "alternative" | "abort";
  alternativeSelector?: string;
  waitMs?: number;
}

export interface IFallbackStrategy {
  // Decide what to do when an action fails
  decide(context: FallbackContext): Promise<FallbackDecision>;

  // Maximum number of retry attempts
  maxAttempts: number;
}
