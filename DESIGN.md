# Design Document

## How the Code is Structured

The project is split into layers, each with one job:

```
src/
├── automator.ts       # Entry point -- loops through forms and runs automation
├── env.ts             # All config values (URLs, paths, feature flags)
├── constants/         # Browser settings, target URLs
├── core/              # Browser management, platform detection, logging, human simulation
├── platforms/         # One folder per ATS platform (Acme, Globex), plus shared base class
├── actions/           # Reusable form interactions (fill input, select dropdown, upload file)
├── interfaces/        # Contracts for future AI-powered features
└── cache/             # Simple in-memory cache
```

### How it works, step by step

1. `automator.ts` creates an orchestrator and loops through two targets (Acme + Globex)
2. The orchestrator launches a browser, navigates to the URL, and figures out which platform it is
3. Platform detection is simple -- if the URL contains `acme.html`, it's Acme; if `globex.html`, it's Globex
4. A registry maps each platform name to its handler class (AcmePlatform or GlobexPlatform)
5. The handler fills the form in 4 steps: personal info, experience, additional questions, submit
6. Each step is wrapped in a helper called `runStep()` that logs timing, takes a screenshot, and catches errors
7. After submission, it reads the confirmation ID from the success page and returns the result

### How platforms are organized

Both `AcmePlatform` and `GlobexPlatform` extend a base class called `BasePlatform`. The base class defines the order of steps (personal info, experience, questions, submit) but each platform fills in those steps differently.

For example, "select skills" on Acme means checking checkboxes. On Globex, it means clicking chip elements. Both use the same profile data, but the UI interaction is completely different.

Things that work the same everywhere (filling a text field, selecting a dropdown, uploading a file) live in the shared `actions/` folder. Things that are unique to one platform (expanding an accordion, toggling a switch) stay in that platform's file.

### How to add a new ATS

1. Create a new folder under `platforms/` with a selectors file and a platform class
2. Add the field value mappings for that platform
3. Register it in the platform registry (one line)
4. Add a URL pattern for detection (one line)

No existing platform code needs to change.

### Field value mapping

The same profile value often maps to different form values. For example, `education: "bachelors"` becomes `"bachelors"` on Acme but `"bs"` on Globex. All these translations are in one file (`field-mappings.ts`) so they're easy to find and update.

## Trade-offs

- **Reliability over speed**: Human-like delays add ~50 seconds per form. This is intentional -- real ATS platforms have bot detection, so realistic timing matters more than fast completion.

- **One selectors file per platform**: This adds a file, but it keeps all CSS selectors in one place. If a selector breaks, you know exactly where to fix it.

- **Only shared what's truly shared**: "Fill a text input" is shared because both platforms do it. "Click a skill chip" is Globex-only and stays there. This avoids forced abstractions.

- **AI-ready but AI-optional**: The system has interfaces for AI-powered field mapping and selector healing, but it works perfectly without them. No API keys needed. This was a conscious choice -- the deterministic path should always work.

## What Was the Hardest Part

The **async typeahead on Globex** was the trickiest. The school search results arrive after a random delay (300-800ms) and come back in random order every time. The solution was to type a few characters, wait for the loading spinner to disappear, then scan the results for a text match. This same approach works for both Acme (instant results) and Globex (delayed results) through a single `TypeaheadHandler`.

The **field mapping problem** was also interesting. Different platforms use different values for the same concept. Rather than scattering translations across the code, putting them all in one central file made it clean and easy to extend.

## AI Tools Used

- **Cursor with Claude**: Used throughout the project for planning the architecture, writing implementations, fixing TypeScript errors, and creating this write-up. Every piece of code was reviewed and understood before moving forward.
- **Web search**: Looked up Playwright best practices, strategy pattern examples, and human-like behavior techniques for avoiding bot detection.
- **Agent skills**: Used the `playwright-e2e-testing` skill for test structure patterns and `nodejs-backend-patterns` skill for clean architecture guidance.

The AI made implementation faster, but the design decisions -- choosing the strategy pattern, keeping field mappings centralized, building the template method for step execution, and designing the AI-ready interface layer -- came from thinking about the actual problem: automating forms across platforms with different UIs but the same data.
