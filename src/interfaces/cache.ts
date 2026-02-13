// Generic caching contract for storing resolved values.
// Used by field mappers, selector resolvers, and AI layers
// to avoid repeated lookups or API calls.

export interface ICache<T = string> {
  get(key: string): Promise<T | undefined>;
  set(key: string, value: T, ttlMs?: number): Promise<void>;
  has(key: string): Promise<boolean>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
}
