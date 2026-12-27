/** @type {import('next').NextConfig} */
const defaultRuntimeCaching = require("next-pwa/cache");

const runtimeCaching = [
  {
    urlPattern: ({ url }) =>
      self.origin === url.origin && url.pathname.startsWith("/api/"),
    handler: "NetworkOnly",
  },
  ...defaultRuntimeCaching.filter(
    (entry) => entry?.options?.cacheName !== "apis"
  ),
];

const withPWA = require("next-pwa")({
  dest: "public",
  register: false,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  buildExcludes: [/middleware-manifest\.json$/],
  publicExcludes: ["!icons/**/*"],
  runtimeCaching,
});

const isDev = process.env.NODE_ENV === "development";
const scriptSrc = [
  "'self'",
  "'unsafe-inline'",
  ...(isDev ? ["'unsafe-eval'"] : []),
  "https://*.clerk.accounts.dev",
  "https://*.clerk.com",
  "https://challenges.cloudflare.com",
  "https://checkout.razorpay.com",
  "https://app.posthog.com",
].join(" ");

const cspHeader = [
  "default-src 'self'",
  `script-src ${scriptSrc}`,
  "worker-src 'self' blob:",
  "child-src 'self' blob: https://challenges.cloudflare.com https://checkout.razorpay.com",
  "frame-src 'self' https://challenges.cloudflare.com https://checkout.razorpay.com https://api.razorpay.com",
  "frame-ancestors 'none'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' blob: data: https://img.clerk.com https://*.razorpay.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://*.clerk.accounts.dev https://*.clerk.com https://clerk-telemetry.com https://challenges.cloudflare.com https://api.razorpay.com https://lumberjack.razorpay.com https://app.posthog.com https://*.ingest.sentry.io",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const nextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  turbopack: {},
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: cspHeader,
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
          },
        ],
      },
    ];
  },
};

module.exports = withPWA(nextConfig);
