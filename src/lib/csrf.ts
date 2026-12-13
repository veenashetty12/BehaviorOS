import { NextRequest } from "next/server";

// CSRF protection: validate Origin or Referer header on mutating requests.
// Blocks cross-site POST/PUT/DELETE even if cookies are sent.
export function validateOrigin(req: NextRequest): boolean {
  const method = req.method.toUpperCase();

  // Safe methods don't need CSRF checks
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
    return true;
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");

  // Localhost bypass applies only outside production
  if (
    process.env.NODE_ENV !== "production" &&
    (host?.startsWith("localhost") || host?.startsWith("127.0.0.1"))
  ) {
    return true;
  }

  if (origin) {
    try {
      const originUrl = new URL(origin);
      return !!host && originUrl.host === host;
    } catch {
      return false;
    }
  }

  const referer = req.headers.get("referer");
  if (referer && host) {
    try {
      const refererUrl = new URL(referer);
      return refererUrl.host === host;
    } catch {
      return false;
    }
  }

  // Authenticated mutating routes require a matching Origin or Referer
  return false;
}
