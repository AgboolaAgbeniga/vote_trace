import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";
import {
  createSupabaseAdminClient,
  isSupabaseServiceRoleConfigured,
} from "@/lib/supabase-server";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "hourly", priority: 1.0 },
    { url: `${SITE_URL}/dashboard`, lastModified: now, changeFrequency: "hourly", priority: 0.95 },
    { url: `${SITE_URL}/polling-units`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/candidates`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/parties`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/map`, lastModified: now, changeFrequency: "hourly", priority: 0.85 },
    { url: `${SITE_URL}/discrepancies`, lastModified: now, changeFrequency: "hourly", priority: 0.85 },
    { url: `${SITE_URL}/assistant`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/integrity`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${SITE_URL}/partners`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/privacy`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/terms`, lastModified: now, changeFrequency: "monthly", priority: 0.3 },
  ];

  // All 36 States + FCT state dashboard views
  const stateRoutes: MetadataRoute.Sitemap = Array.from({ length: 37 }, (_, i) => ({
    url: `${SITE_URL}/dashboard?state_id=${i + 1}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.75,
  }));

  const dynamicRoutes: MetadataRoute.Sitemap = [];
  if (isSupabaseServiceRoleConfigured()) {
    try {
      const admin = createSupabaseAdminClient();
      const { data: discrepancies } = await admin
        .from("discrepancy_reports")
        .select("id, updated_at, created_at")
        .order("created_at", { ascending: false })
        .limit(200);

      for (const row of discrepancies ?? []) {
        dynamicRoutes.push({
          url: `${SITE_URL}/discrepancies/${encodeURIComponent(row.id)}`,
          lastModified: new Date(row.updated_at || row.created_at || now),
          changeFrequency: "daily",
          priority: 0.7,
        });
      }
    } catch {
      // Gracefully keep static + state routes during offline build
    }
  }

  return [...staticRoutes, ...stateRoutes, ...dynamicRoutes];
}
