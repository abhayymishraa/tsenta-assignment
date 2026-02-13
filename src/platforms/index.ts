import type { Page } from "playwright";
import type { UserProfile } from "@/types";
import type { PlatformType } from "@/core/platform-detector";
import { BasePlatform } from "@/platforms/base-platform";
import type { PlatformDeps } from "@/platforms/base-platform";
import { AcmePlatform } from "@/platforms/acme/acme-platform";
import { GlobexPlatform } from "@/platforms/globex/globex-platform";

type PlatformConstructor = new (
  page: Page,
  profile: UserProfile,
  deps?: PlatformDeps,
) => BasePlatform;

// Registry maps platform identifiers to their implementations.
// Add new platforms here -- no changes needed elsewhere.
const PLATFORM_REGISTRY: Record<PlatformType, PlatformConstructor> = {
  acme: AcmePlatform,
  globex: GlobexPlatform,
};

export function createPlatform(
  type: PlatformType,
  page: Page,
  profile: UserProfile,
  deps?: PlatformDeps,
): BasePlatform {
  const PlatformClass = PLATFORM_REGISTRY[type];
  if (!PlatformClass) {
    throw new Error(`No platform implementation registered for: ${type}`);
  }
  return new PlatformClass(page, profile, deps);
}

export { BasePlatform, type PlatformDeps } from "@/platforms/base-platform";
