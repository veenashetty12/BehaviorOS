import { PostHog } from "posthog-node";

let _client: PostHog | null = null;

export function getPostHogServer(): PostHog | null {
  if (!process.env.NEXT_PUBLIC_POSTHOG_KEY) return null;

  if (!_client) {
    _client = new PostHog(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST ?? "https://app.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }

  return _client;
}

export function trackEvent(
  userId: string,
  event: string,
  properties?: Record<string, unknown>
): void {
  const client = getPostHogServer();
  if (!client) return;

  try {
    client.capture({
      distinctId: userId,
      event,
      properties: {
        ...properties,
        $lib: "behavioros-server",
      },
    });
  } catch {
    // Non-critical — never throw from analytics
  }
}

/** Events catalogue — keep in sync with client-side events */
export const Events = {
  SIGN_UP: "sign_up",
  FIRST_CHECKIN: "first_checkin",
  HABIT_LOGGED: "habit_logged",
  HABIT_CREATED: "habit_created",
  HABIT_TEMPLATE_ADDED: "habit_template_added",
  REPORT_VIEWED: "report_viewed",
  UPGRADE_CLICKED: "upgrade_clicked",
  TRIAL_STARTED: "trial_started",
  TRIAL_EXPIRED: "trial_expired",
  SUBSCRIPTION_CREATED: "subscription_created",
  PUSH_SUBSCRIBED: "push_subscribed",
  WEEKLY_REPORT_SENT: "weekly_report_sent",
  OG_CARD_SHARED: "og_card_shared",
} as const;
