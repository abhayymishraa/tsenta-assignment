// Maps URL patterns to platform identifiers
const PLATFORM_PATTERNS: Record<string, RegExp> = {
  acme: /acme\.html/,
  globex: /globex\.html/,
};

export type PlatformType = "acme" | "globex";

// Detect platform from URL pattern matching
export function detectPlatform(url: string): PlatformType {
  for (const [platform, pattern] of Object.entries(PLATFORM_PATTERNS)) {
    if (pattern.test(url)) return platform as PlatformType;
  }

  throw new PlatformDetectionError(url);
}

export class PlatformDetectionError extends Error {
  constructor(url: string) {
    super(`No platform handler found for URL: ${url}`);
    this.name = "PlatformDetectionError";
  }
}
