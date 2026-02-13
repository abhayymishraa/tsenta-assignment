import { test, expect } from "@playwright/test";
import { ApplicationOrchestrator } from "../../src/core/orchestrator";
import { sampleProfile } from "../../src/profile";

const BASE_URL = "http://localhost:3939";

test.describe("Automation - End to End", () => {
  let orchestrator: ApplicationOrchestrator;

  test.beforeAll(() => {
    orchestrator = new ApplicationOrchestrator(sampleProfile);
  });

  test("successfully submits Acme Corp application", async () => {
    const result = await orchestrator.applyToJob(`${BASE_URL}/acme.html`);

    expect(result.success).toBe(true);
    expect(result.confirmationId).toMatch(/^ACM-/);
    expect(result.durationMs).toBeGreaterThan(0);
    expect(result.error).toBeUndefined();
  });

  test("successfully submits Globex Corp application", async () => {
    const result = await orchestrator.applyToJob(`${BASE_URL}/globex.html`);

    expect(result.success).toBe(true);
    expect(result.confirmationId).toMatch(/^GX-/);
    expect(result.durationMs).toBeGreaterThan(0);
    expect(result.error).toBeUndefined();
  });

  test("returns error for invalid URL", async () => {
    const result = await orchestrator.applyToJob(`${BASE_URL}/nonexistent.html`);

    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });
});
