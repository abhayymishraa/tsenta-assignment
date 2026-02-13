# Design Document

## How the Code is Structured

The system uses a **Strategy Pattern** with a **Template Method** at its core, organized into four layers:

```
src/
├── core/           # Orchestration, platform detection, human behavior, logging
├── platforms/      # Strategy layer: base class, registry, per-platform adapters
├── actions/        # Shared field interactions (text, dropdown, typeahead, upload)
├── interfaces/     # Contracts for AI-augmented fallback (field mapper, selector resolver, cache)
├── cache/          # In-memory cache for AI-resolved values
├── constants/      # Browser config, application targets
└── env.ts          # Single source of truth for all environment variables
```

### Layer Responsibilities

**Core** handles browser lifecycle, URL-based platform detection, structured logging with step timers, and human-like interaction simulation (variable typing speed, randomized delays, hover-before-click).

**Platforms** is the strategy layer. `BasePlatform` defines the template method (`apply()` calls `fillPersonalInfo` -> `fillExperience` -> `fillAdditionalQuestions` -> `submitForm`) and a `runStep()` wrapper that automatically handles logging, screenshots, and error capture for every step. Each platform (Acme, Globex) extends this base and implements its own form-filling logic. Selectors are isolated in dedicated files per platform for maintainability.

**Actions** contains shared field operations that both platforms reuse: filling inputs, selecting dropdowns, checking boxes, handling typeaheads (both sync and async), and file uploads. These are UI-pattern abstractions, not platform abstractions.

**Interfaces + Cache** define contracts (`IFieldMapper`, `ISelectorResolver`, `IFallbackStrategy`, `ICache`) that allow swapping the deterministic implementations with AI-powered ones. The static implementations work by default. AI is only called when deterministic matching fails, and results are cached to avoid repeated API calls.

### How Platform Detection Works

URL pattern matching via regex in `platform-detector.ts`. Each URL pattern maps to a platform identifier (`acme`, `globex`). The registry in `platforms/index.ts` maps identifiers to constructors.

### How to Add a Third ATS

1. Create `src/platforms/newats/newats-selectors.ts` with CSS selectors
2. Create `src/platforms/newats/newats-platform.ts` extending `BasePlatform`
3. Add a mapping entry in `field-mappings.ts`
4. Register in `platforms/index.ts` registry
5. Add URL pattern in `platform-detector.ts`

No existing platform code is modified. Open/Closed principle.

### Field Mapping Strategy

Profile values don't always match form values (e.g., `education: "bachelors"` maps to `"bachelors"` on Acme but `"bs"` on Globex). All mappings are centralized in `field-mappings.ts` with a `PlatformMappings` interface. Each platform's `resolveMapping()` method checks an injected `IFieldMapper` first (for AI-powered resolution), then falls back to the static map.

## Trade-offs

**Deterministic over AI-first**: The system works perfectly without any AI dependencies or API keys. AI augmentation is additive, not required. This was intentional -- reliability matters more than cleverness for ATS automation.

**Isolated selectors files**: Each platform has a dedicated selectors file. This adds a file per platform but makes selector maintenance trivial and enables future self-healing selector resolution.

**Human-like behavior is always on**: Delays and variable typing are not optional. This adds ~50s per form but makes the automation indistinguishable from a human. Real ATS platforms have bot detection.

**No over-abstraction**: Actions like "expand accordion" or "click chip" live in platform implementations, not in the shared actions layer. Only truly universal patterns (fill input, select dropdown, upload file) are shared. Abstractions are earned by appearing in 2+ platforms.

## What Was the Hardest Part

The **async typeahead on Globex** was the trickiest interaction. Results arrive after a random 300-800ms delay in shuffled order, so the automation can't rely on DOM presence or ordering. The solution: type a partial query, wait for the loading spinner to disappear, then scan the results list for a text match. The `TypeaheadHandler` abstracts this pattern for both sync (Acme) and async (Globex) variants.

The **field mapping problem** was architecturally interesting. The same profile field maps to different form values across platforms. Rather than hardcoding translations in each platform, centralizing mappings in one file with a shared interface made it clean and extensible for AI fallback.

## AI Tools Used

- **Cursor** with Claude: Used for planning the architecture, generating initial implementations, debugging TypeScript compilation errors, and writing this design document. All code was reviewed and understood before committing.
- **Web search**: Used to research Playwright best practices, strategy pattern implementations, and human-like behavior techniques for bot detection evasion.

The AI accelerated the implementation but the architectural decisions (strategy pattern, template method, interface-based DI for AI readiness, centralized field mappings) were deliberate design choices driven by the problem domain.
