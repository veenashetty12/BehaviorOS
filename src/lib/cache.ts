/**
 * Lightweight Upstash Redis response cache with graceful no-op fallback.
 * When UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN are unset,
 * `getCached` returns null and `setCached` is a no-op.
 */

interface RedisClient {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown, opts?: { ex?: number }): Promise<unknown>;
  del(...keys: string[]): Promise<unknown>;
}

let _redis: RedisClient | null = null;
let _init = false;

async function getRedis(): Promise<RedisClient | null> {
  if (_init) return _redis;
  _init = true;

  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    try {
      const { Redis } = await import("@upstash/redis");
      _redis = new Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
      }) as unknown as RedisClient;
    } catch {
      _redis = null;
    }
  }
  return _redis;
}

export async function getCached<T>(key: string): Promise<T | null> {
  try {
    const redis = await getRedis();
    if (!redis) return null;
    return await redis.get<T>(key);
  } catch {
    return null;
  }
}

export async function setCached(key: string, value: unknown, ttlSeconds = 300): Promise<void> {
  try {
    const redis = await getRedis();
    if (!redis) return;
    await redis.set(key, value, { ex: ttlSeconds });
  } catch {
    // Non-critical cache write failure
  }
}

export async function invalidateCache(...keys: string[]): Promise<void> {
  try {
    const redis = await getRedis();
    if (!redis || keys.length === 0) return;
    await redis.del(...keys);
  } catch {
    // Non-critical cache invalidation failure
  }
}
