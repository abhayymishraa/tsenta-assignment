import { test, expect } from "@playwright/test";
import { detectPlatform, PlatformDetectionError } from "../../src/core/platform-detector";

test.describe("Platform Detector", () => {
  test("detects acme from URL", () => {
    expect(detectPlatform("http://localhost:3939/acme.html")).toBe("acme");
  });

  test("detects globex from URL", () => {
    expect(detectPlatform("http://localhost:3939/globex.html")).toBe("globex");
  });

  test("detects platform regardless of host or port", () => {
    expect(detectPlatform("http://example.com/acme.html")).toBe("acme");
    expect(detectPlatform("https://ats.company.io/globex.html")).toBe("globex");
  });

  test("throws PlatformDetectionError for unknown URL", () => {
    expect(() => detectPlatform("http://localhost:3939/unknown.html")).toThrow(
      PlatformDetectionError,
    );
  });

  test("throws for empty URL", () => {
    expect(() => detectPlatform("")).toThrow(PlatformDetectionError);
  });
});
