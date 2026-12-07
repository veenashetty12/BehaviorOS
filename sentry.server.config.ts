import * as Sentry from "@sentry/nextjs";

const SENTRY_DSN = process.env.NEXT_PUBLIC_SENTRY_DSN;

Sentry.init({
  dsn: SENTRY_DSN,
  enabled: !!SENTRY_DSN && process.env.NODE_ENV === "production",

  tracesSampleRate: 0.05, // 5% server-side (more expensive)

  beforeSend(event) {
    // Strip sensitive headers
    if (event.request?.headers) {
      const sanitized = { ...event.request.headers };
      delete sanitized["authorization"];
      delete sanitized["cookie"];
      event.request.headers = sanitized;
    }
    return event;
  },
});
