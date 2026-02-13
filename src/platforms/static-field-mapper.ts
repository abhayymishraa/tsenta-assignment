import type { IFieldMapper, MappingContext } from "@/interfaces";
import type { ICache } from "@/interfaces";

// Default implementation that uses static lookup tables.
// Falls through to cache for AI-resolved values from previous runs.
export class StaticFieldMapper implements IFieldMapper {
  private mappings: Record<string, Record<string, string>>;
  private cache: ICache;

  constructor(
    mappings: Record<string, Record<string, string>>,
    cache: ICache,
  ) {
    this.mappings = mappings;
    this.cache = cache;
  }

  async mapValue(category: string, profileValue: string): Promise<string | undefined> {
    // Try static mapping first
    const categoryMap = this.mappings[category];
    if (categoryMap?.[profileValue]) {
      return categoryMap[profileValue];
    }

    // Try cache for previously AI-resolved values
    const cacheKey = `${category}:${profileValue}`;
    return this.cache.get(cacheKey);
  }

  // Context-aware mapping for future AI integration
  async mapWithContext(context: MappingContext): Promise<string | undefined> {
    const { profileValue } = context;

    // Static mapper only does direct lookup, no context analysis
    // AI implementation would use fieldLabel + availableOptions to infer
    return this.mapValue(context.fieldLabel, profileValue);
  }
}
