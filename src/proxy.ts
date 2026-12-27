import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

// Static/public marketing & legal pages that don't need server-side Clerk session handshake
const isBypassedPublicPage = (pathname: string) =>
  pathname === "/" ||
  pathname === "/demo" ||
  pathname === "/privacy" ||
  pathname === "/terms";

// Public routes — anyone can access without signing in
const isPublicRoute = createRouteMatcher([
  "/",
  "/demo",
  "/privacy",
  "/terms",
  "/manifest.json",
  "/sw.js",
  "/workbox-(.*)",
  "/icons/(.*)",
  "/sign-in(.*)",
  "/sign-up(.*)",
  "/sso-callback(.*)",
  "/api/webhooks/(.*)",
  "/api/cron/(.*)",
  "/api/health",
]);

const clerkHandler = clerkMiddleware(async (auth, request) => {
  if (!isPublicRoute(request)) {
    await auth.protect();
  }
});

export default function proxy(request: NextRequest, event: NextFetchEvent) {
  if (isBypassedPublicPage(request.nextUrl.pathname)) {
    return NextResponse.next();
  }
  return clerkHandler(request, event);
}

export const config = {
  matcher: [
    // Skip Next.js internals and static files
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes
    "/(api|trpc)(.*)",
  ],
};
