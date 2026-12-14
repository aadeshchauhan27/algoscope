import posthog from "posthog-js";

// PostHog runs only on the live production site, never on localhost or Vercel preview links.
// Open any page with ?internal=1 once to stop tracking your own browser (?internal=0 undoes it).
try {
  const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
  const isProd = process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
  const q = new URLSearchParams(location.search).get("internal");
  if (q === "1") localStorage.setItem("as_internal", "1");
  if (q === "0") localStorage.removeItem("as_internal");
  const internal = localStorage.getItem("as_internal") === "1";

  if (key && isProd && !internal) {
    posthog.init(key, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com",
      defaults: "2026-08-30",
      person_profiles: "identified_only",
    });
    posthog.register({ app: "algoscope-web" });
  }
} catch {
  /* storage blocked or analytics failed: the site keeps working */
}
