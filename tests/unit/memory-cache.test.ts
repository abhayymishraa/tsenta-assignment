import { test, expect } from "@playwright/test";
import { MemoryCache } from "../../src/cache/memory-cache";

test.describe("MemoryCache", () => {
  let cache: MemoryCache;

  test.beforeEach(() => {
    cache = new MemoryCache();
  });

  test("stores and retrieves values", async () => {
    await cache.set("key", "value");
    expect(await cache.get("key")).toBe("value");
  });

  test("returns undefined for missing keys", async () => {
    expect(await cache.get("nonexistent")).toBeUndefined();
  });

  test("checks existence with has()", async () => {
    await cache.set("key", "value");
    expect(await cache.has("key")).toBe(true);
    expect(await cache.has("missing")).toBe(false);
  });

  test("deletes entries", async () => {
    await cache.set("key", "value");
    await cache.delete("key");
    expect(await cache.get("key")).toBeUndefined();
  });

  test("clears all entries", async () => {
    await cache.set("a", "1");
    await cache.set("b", "2");
    await cache.clear();
    expect(cache.size).toBe(0);
  });

  test("expires entries after TTL", async () => {
    await cache.set("key", "value", 50);
    expect(await cache.get("key")).toBe("value");

    // Wait for expiry
    await new Promise((r) => setTimeout(r, 100));
    expect(await cache.get("key")).toBeUndefined();
  });

  test("tracks size correctly", async () => {
    expect(cache.size).toBe(0);
    await cache.set("a", "1");
    expect(cache.size).toBe(1);
    await cache.set("b", "2");
    expect(cache.size).toBe(2);
  });
});
