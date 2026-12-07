import * as Sentry from "@sentry/nextjs";

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: SENTRY_DSN,
  enabled: !!SENTRY_DSN && process.env.NODE_ENV === "production",

  // Performance
  tracesSampleRate: 0.1, // 10% of transactions

  // Errors
  sampleRate: 1.0, // 100% of errors

  // Filter noise
  ignoreErrors: [
    "ResizeObserver loop limit exceeded",
    "Non-Error promise rejection captured",
    /AbortError/,
    /ChunkLoadError/,
  ],

  beforeSend(event, hint) {
    const error = hint.originalException;
    if (error instanceof Error && error.message.includes("NEXT_NOT_FOUND")) {
      return null;
    }
    return event;
  },
});
