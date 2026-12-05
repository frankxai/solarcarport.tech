import { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/site-routes.mjs';

/**
 * Crawl policy, stated deliberately rather than inherited from a bare wildcard.
 *
 * - `*`: the public site is crawlable; API routes are not (they answer JSON, not pages).
 * - `OAI-SearchBot`: explicitly allowed. This is the crawler behind ChatGPT search
 *   citations. Blocking it removes the only AI surface where a citation can point back
 *   at this site, which is the opposite of what this slice is for.
 * - `GPTBot`: DELIBERATELY ALLOWED, and this is a decision, not an oversight.
 *   GPTBot is the model-training crawler, not the search/citation crawler. Everything
 *   this property publishes is already public business information — Impressum,
 *   published prices, product and project photos — so training exposure costs no
 *   confidentiality. The decision is reversible in one line: change the GPTBot rule to
 *   `disallow: '/'` if the operator prefers to opt out. Do not delete the rule and
 *   leave the wildcard to decide by accident.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
      {
        userAgent: 'OAI-SearchBot',
        allow: '/',
        disallow: ['/api/'],
      },
      {
        userAgent: 'GPTBot',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
