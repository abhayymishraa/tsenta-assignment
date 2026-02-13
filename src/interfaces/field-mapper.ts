// Contract for mapping profile values to platform-specific form values.
// Static implementation uses hardcoded maps. AI implementation would call an LLM
// when the static map has no match, then cache the result.

export interface MappingContext {
  fieldLabel: string;
  profileValue: string;
  availableOptions?: string[];
}

export interface IFieldMapper {
  // Map a profile field value to the platform's form value
  mapValue(category: string, profileValue: string): Promise<string | undefined>;

  // Map with page context for AI-powered resolution when static fails
  mapWithContext(context: MappingContext): Promise<string | undefined>;
}
