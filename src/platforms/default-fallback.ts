import type {
  IFallbackStrategy,
  FallbackContext,
  FallbackDecision,
} from "@/interfaces";

// Default retry strategy with exponential backoff.
// AI implementation would analyze DOM state and suggest alternatives.
export class DefaultFallbackStrategy implements IFallbackStrategy {
  maxAttempts: number;

  constructor(maxAttempts = 3) {
    this.maxAttempts = maxAttempts;
  }

  async decide(context: FallbackContext): Promise<FallbackDecision> {
    if (context.attemptNumber >= this.maxAttempts) {
      return { strategy: "abort" };
    }

    // Exponential backoff: 500ms, 1000ms, 2000ms
    const waitMs = 500 * Math.pow(2, context.attemptNumber - 1);

    return { strategy: "retry", waitMs };
  }
}
