import type { ICache } from "@/interfaces";

interface CacheEntry<T> {
  value: T;
  expiresAt?: number;
}

// Simple in-memory cache. AI-generated mappings and healed selectors
// are stored here to avoid repeated lookups within a session.
export class MemoryCache<T = string> implements ICache<T> {
  private store = new Map<string, CacheEntry<T>>();

  async get(key: string): Promise<T | undefined> {
    const entry = this.store.get(key);
    if (!entry) return undefined;

    if (entry.expiresAt && Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return undefined;
    }

    return entry.value;
  }

  async set(key: string, value: T, ttlMs?: number): Promise<void> {
    this.store.set(key, {
      value,
      expiresAt: ttlMs ? Date.now() + ttlMs : undefined,
    });
  }

  async has(key: string): Promise<boolean> {
    const value = await this.get(key);
    return value !== undefined;
  }

  async delete(key: string): Promise<void> {
    this.store.delete(key);
  }

  async clear(): Promise<void> {
    this.store.clear();
  }

  get size(): number {
    return this.store.size;
  }
}
