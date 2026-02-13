import { test, expect } from "@playwright/test";
import { DefaultFallbackStrategy } from "../../src/platforms/default-fallback";

test.describe("DefaultFallbackStrategy", () => {
  test("retries with exponential backoff", async () => {
    const strategy = new DefaultFallbackStrategy(3);

    const first = await strategy.decide({
      action: "click",
      selector: "#btn",
      error: new Error("timeout"),
      attemptNumber: 1,
    });

    expect(first.strategy).toBe("retry");
    expect(first.waitMs).toBe(500);

    const second = await strategy.decide({
      action: "click",
      selector: "#btn",
      error: new Error("timeout"),
      attemptNumber: 2,
    });

    expect(second.strategy).toBe("retry");
    expect(second.waitMs).toBe(1000);
  });

  test("aborts after max attempts", async () => {
    const strategy = new DefaultFallbackStrategy(3);

    const decision = await strategy.decide({
      action: "click",
      selector: "#btn",
      error: new Error("timeout"),
      attemptNumber: 3,
    });

    expect(decision.strategy).toBe("abort");
  });

  test("respects custom max attempts", async () => {
    const strategy = new DefaultFallbackStrategy(1);
    expect(strategy.maxAttempts).toBe(1);

    const decision = await strategy.decide({
      action: "click",
      selector: "#btn",
      error: new Error("timeout"),
      attemptNumber: 1,
    });

    expect(decision.strategy).toBe("abort");
  });
});
