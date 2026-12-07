import { describe, it, expect } from "vitest";
import { getCached, setCached, invalidateCache } from "@/lib/cache";

describe("Redis Cache helper (graceful no-op without env vars)", () => {
  it("returns null on getCached when Upstash env vars are absent", async () => {
    const val = await getCached("test:key");
    expect(val).toBeNull();
  });

  it("resolves cleanly on setCached and invalidateCache when Upstash is absent", async () => {
    await expect(setCached("test:key", { ok: true }, 60)).resolves.toBeUndefined();
    await expect(invalidateCache("test:key")).resolves.toBeUndefined();
    await expect(invalidateCache()).resolves.toBeUndefined();
  });
});
