import { auth } from "@clerk/nextjs/server";
import { NextRequest, NextResponse } from "next/server";
import { timingSafeEqual } from "crypto";
import { getCached, setCached } from "@/lib/cache";

// ── API Guard: lightweight auth + soft-delete revocation + rate limiting ──
// Soft-delete status is cached in Redis/memory so deleted accounts are blocked immediately without DB overhead.

// Simple in-memory rate limiter + deleted-user revocation cache
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const deletedUsersLocal = new Set<string>();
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
      const { Ratelimit } = await import("@upstash/ratelimit");
      const { Redis } = await import("@upstash/redis");
      const redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL!,
        token: process.env.UPSTASH_REDIS_REST_TOKEN!,
      });
      _ratelimit = new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(60, "1 m"), analytics: true });
    } catch (err) {
      logError("ratelimit-init", err);
    }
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

export async function markUserDeleted(userId: string): Promise<void> {
  deletedUsersLocal.add(userId);
  await setCached(`deleted:${userId}`, true, 30 * 24 * 60 * 60);
}

async function isUserDeleted(userId: string): Promise<boolean> {
  if (deletedUsersLocal.has(userId)) return true;
  const cached = await getCached<boolean>(`deleted:${userId}`);
  if (cached) {
    deletedUsersLocal.add(userId);
    return true;
  }
  return false;
}

/**
 * Lightweight API guard — auth + revocation check + rate limit
 */
export async function apiGuard(): Promise<GuardResult | NextResponse> {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (await isUserDeleted(userId)) {
    return NextResponse.json({ error: "Account has been deleted" }, { status: 403 });
  }

  const upstash = await getRatelimit();
  if (upstash) {
    try {
      const { success } = await upstash.limit(userId);
      if (!success) {
        return NextResponse.json(
          { error: "Too many requests. Try again in a minute." },
          { status: 429 }
        );
      }
    } catch (err) {
      logError("ratelimit-upstash", err);
      if (!checkRateLimit(userId)) {
        return NextResponse.json(
          { error: "Too many requests. Try again in a minute." },
          { status: 429 }
        );
      }
    }
  } else if (!checkRateLimit(userId)) {
    return NextResponse.json(
      { error: "Too many requests. Try again in a minute." },
      { status: 429 }
    );
  }

  return { userId };
}

/**
 * Rate limiter for public/unauthenticated routes keyed by client IP.
 */
export async function publicRateLimit(req: NextRequest): Promise<NextResponse | null> {
  const forwarded = req.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  const key = `ip:${ip}`;

  const upstash = await getRatelimit();
  if (upstash) {
    try {
      const { success } = await upstash.limit(key);
      if (!success) {
        return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
      }
      return null;
    } catch (err) {
      logError("public-ratelimit-upstash", err);
    }
  }

  if (!checkRateLimit(key)) {
    return NextResponse.json({ error: "Too many requests. Try again in a minute." }, { status: 429 });
  }
  return null;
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

/**
 * Constant-time bearer secret check for cron endpoints
 */
export function verifyCronSecret(authHeader: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !authHeader) return false;
  const expected = `Bearer ${secret}`;
  const a = Buffer.from(authHeader);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}
