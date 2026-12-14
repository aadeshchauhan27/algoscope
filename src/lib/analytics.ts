import posthog from "posthog-js";

/** Sends an event only when PostHog was started (production, not an internal browser). */
export function track(event: string, props?: Record<string, unknown>) {
  try {
    if (posthog.__loaded) posthog.capture(event, props);
  } catch {
    /* analytics must never break the page */
  }
}
