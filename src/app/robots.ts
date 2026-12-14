import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";

// Preview deployments are kept out of search; only production is indexed.
export default function robots(): MetadataRoute.Robots {
  const live = !process.env.VERCEL_ENV || process.env.VERCEL_ENV === "production";
  return live
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: absUrl("/sitemap.xml") }
    : { rules: { userAgent: "*", disallow: "/" } };
}
