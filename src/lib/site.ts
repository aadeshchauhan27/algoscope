// Public site address. Set NEXT_PUBLIC_SITE_URL once the custom domain is live;
// until then Vercel's production URL is used.
const fromVercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : undefined;

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  fromVercel ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const SITE_NAME = "Algoscope";
export const SITE_TAGLINE =
  "Learn data structures, algorithms and system design with step-by-step animations.";

export const absUrl = (path: string) => `${SITE_URL}${path}`;

/** JSON for a <script type="application/ld+json">, with < escaped. */
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");
