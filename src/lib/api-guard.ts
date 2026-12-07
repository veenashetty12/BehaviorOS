import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

// ── API Guard: lightweight auth + rate limiting ──
// Removed DB lookup for deletedAt — was adding 300ms to every request
// Soft-delete check runs only on settings page (rare)

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 60;

// Lazy-initialized Upstash rate limiter (falls back to in-memory when env vars absent)
let _ratelimit: { limit: (id: string) => Promise<{ success: boolean }> } | null = null;
let _ratelimitInit = false;
async function getRatelimit() {
  if (_ratelimitInit) return _ratelimit;
  _ratelimitInit = true;
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      // @ts-ignore — optional peer dependency; installed at runtime when UPSTASH env vars are set
      const { Ratelimit } = await import("@upstash/ratelimit");
      // @ts-ignore
      const { Redis } = await import("@upstash/redis");
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL!,
        token: process.env.UPSTASH_REDIS_REST_TOKEN!,
      });
      _ratelimit = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(60, "1 m"), analytics: true });
    } catch {}
  }
  return _ratelimit;
}

function checkRateLimit(userId: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(userId);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(userId, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }

  entry.count++;
  if (entry.count > RATE_LIMIT_MAX) return false;
  return true;
}

// Clean up every 5 min
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, val] of rateLimitMap) {
      if (now > val.resetAt) rateLimitMap.delete(key);
    }
  }, 5 * 60_000);
}

export interface GuardResult {
  userId: string;
}

/**
 * Lightweight API guard — auth + rate limit only
 * No DB query — keeps response time under 300ms
 */
export async function apiGuard(): Promise<GuardResult | NextResponse> {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const upstash = await getRatelimit();
  if (upstash) {
    const { success } = await upstash.limit(userId);
    if (!success) {
      return NextResponse.json(
        { error: "Too many requests. Try again in a minute." },
        { status: 429 }
      );
    }
  } else if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429 }
    );
  }

  return { userId };
}

export function isGuardError(result: GuardResult | NextResponse): result is NextResponse {
  return result instanceof NextResponse;
}

/**
 * Sanitized error logging
 */
export function logError(routeName: string, err: unknown): void {
  const message = err instanceof Error ? err.message : "Unknown error";
  console.error(`[${routeName}]`, message);
}
