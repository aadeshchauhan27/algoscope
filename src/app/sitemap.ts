import type { MetadataRoute } from "next";
import { DSA } from "@/content/catalog";
import { absUrl } from "@/lib/site";

const SITE_UPDATED = "2026-12-14";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: absUrl("/"), lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/dsa"), lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.9 },
    { url: absUrl("/system-design"), lastModified: SITE_UPDATED, changeFrequency: "weekly", priority: 0.7 },
    ...DSA.map((p) => ({
      url: absUrl(`/dsa/${p.slug}`),
      lastModified: p.updated,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
  ];
}
