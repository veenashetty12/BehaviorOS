import { NextRequest } from "next/server";

// CSRF protection: validate Origin header on mutating requests
// Blocks cross-site POST/PUT/DELETE even if cookies are somehow sent
export function validateOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();

  // Safe methods don't need CSRF checks
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");

  // In development, allow localhost
  if (host?.startsWith("localhost") || host?.startsWith("127.0.0.1")) {
    return true;
  }

  // In production: origin must match host
  if (!origin) {
    // No origin header = likely same-origin (browsers always send Origin on cross-origin)
    // But to be safe, also check referer
    const referer = req.headers.get("referer");
    if (referer && host) {
      try {
        const refererUrl = new URL(referer);
        return refererUrl.host === host;
      } catch {
        return false;
      }
    }
    // Server-to-server calls (webhooks) won't have origin — allow if they have other auth
    return true;
  }

  try {
    const originUrl = new URL(origin);
    return originUrl.host === host;
  } catch {
    return false;
  }
}
