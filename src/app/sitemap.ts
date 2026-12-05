import { MetadataRoute } from 'next';
import { sitemapRoutes } from '@/lib/site-routes.mjs';

/**
 * Built from the shared route registry (src/lib/site-routes.mjs). Non-public routes are
 * filtered out there, so the multi-tenant embed can never leak into the sitemap, and
 * `lastModified` is a reviewed date instead of being omitted entirely (which is what
 * the previous version did).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapRoutes().map((entry) => ({
    url: entry.url,
    lastModified: entry.lastModified,
    changeFrequency: 'monthly' as const,
    priority: entry.priority,
  }));
}
