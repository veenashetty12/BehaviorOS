import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";
import { verifyCronSecret, apiGuard, isGuardError, markUserDeleted, publicRateLimit } from "@/lib/api-guard";

describe("api-guard security helpers", () => {
  beforeEach(() => {
    vi.stubEnv("CRON_SECRET", "super-secret-cron-token-123");
  });

  it("verifies cron secret in constant time", () => {
    expect(verifyCronSecret("Bearer super-secret-cron-token-123")).toBe(true);
    expect(verifyCronSecret("Bearer wrong-secret-cron-token-123")).toBe(false);
    expect(verifyCronSecret("Bearer short")).toBe(false);
    expect(verifyCronSecret(null)).toBe(false);
  });

  it("allows active authenticated user and blocks deleted user", async () => {
    const res = await apiGuard();
    expect(isGuardError(res)).toBe(false);

    await markUserDeleted("user_test123");
    const blocked = await apiGuard();
    expect(isGuardError(blocked)).toBe(true);
    if (isGuardError(blocked)) {
      expect(blocked.status).toBe(403);
    }
  });

  it("allows public requests under IP rate limit", async () => {
    const req = new NextRequest("https://app.behavioros.com/api/health", {
      headers: { "x-forwarded-for": "203.0.113.10" },
    });
    const res = await publicRateLimit(req);
    expect(res).toBeNull();
  });
});
