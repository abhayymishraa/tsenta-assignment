import type { Page } from "playwright";
import type { UserProfile } from "@/types";
import type { PlatformType } from "@/core/platform-detector";
import { BasePlatform } from "@/platforms/base-platform";
import { AcmePlatform } from "@/platforms/acme/acme-platform";
import { GlobexPlatform } from "@/platforms/globex/globex-platform";

// Registry maps platform identifiers to their implementations.
// Add new platforms here -- no changes needed elsewhere.
const PLATFORM_REGISTRY: Record<PlatformType, new (page: Page, profile: UserProfile) => BasePlatform> = {
  acme: AcmePlatform,
  globex: GlobexPlatform,
};

export function createPlatform(
  type: PlatformType,
  page: Page,
  profile: UserProfile,
): BasePlatform {
  const PlatformClass = PLATFORM_REGISTRY[type];
  if (!PlatformClass) {
    throw new Error(`No platform implementation registered for: ${type}`);
  }
  return new PlatformClass(page, profile);
}

export { BasePlatform } from "@/platforms/base-platform";
