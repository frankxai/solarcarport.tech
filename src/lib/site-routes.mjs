/**
 * Single source of truth for the public route set of this app.
 *
 * `src/app/sitemap.ts`, `src/app/llms.txt/route.ts` and
 * `tests/public-invariants.test.mjs` all read this file. A route that exists on disk
 * but is not listed here fails the invariant test, and so does a route listed here
 * that has no `page.tsx`.
 *
 * `draft: true` marks a route that must exist but must not be advertised: it stays
 * out of the sitemap and out of llms.txt, and the test requires it to declare
 * `robots: 'noindex'` instead of a canonical. Today that is exactly one route, the
 * multi-tenant widget embed, which renders a customer's own branding.
 */
export const SITE_URL = 'https://solarcarport.tech';

/**
 * Hand-reviewed date of this route set. Replaces per-request timestamps: the previous
 * sitemap published no `lastModified` at all, so crawlers had no change signal.
 */
export const CONTENT_REVIEWED_AT = '2026-12-05';

export const ROUTES = [
  {
    path: '/',
    label: 'Startseite',
    summary:
      'Solarcarports, PV-Terrassen und Solar-Überdachungen aus Seesen: Systeme, Bausatz-Konfigurator, Referenzen und Kontakt.',
    priority: 1,
    draft: false,
  },
  {
    path: '/v2',
    label: 'V2 Ansicht',
    summary:
      'Zweite Darstellung der Startseite: Aus Parkfläche wird Energiefläche.',
    priority: 0.5,
    draft: false,
  },
  {
    path: '/digital',
    label: 'Digital Storefront',
    summary:
      'Digitale Produkte: Praxis-Blueprint, KI-Prompt-Paket und B2B-Solarpflicht-Playbook. Der Checkout ist nicht aktiv.',
    priority: 0.8,
    draft: false,
  },
  {
    path: '/commercial-audit',
    label: 'Commercial Audit',
    summary:
      'Potentialanalyse zur deutschen Solar-Parkplatzpflicht 2026 für Gewerbe, Kommunen und Flottenbetreiber.',
    priority: 0.8,
    draft: false,
  },
  {
    path: '/system-check',
    label: 'System-Check',
    summary:
      'System- und Statik-Diagnose für geplante oder bestehende Solarcarports.',
    priority: 0.7,
    draft: false,
  },
  {
    path: '/partner-widget',
    label: 'Partner-Widget',
    summary:
      'White-Label-Konfigurator als Embed für Installateure und Fachbetriebe.',
    priority: 0.7,
    draft: false,
  },
  {
    path: '/vault',
    label: 'Vault',
    summary:
      'Digitaler Solar-Architektur-Vault mit Ressourcen und Werkzeugen für Solar-Profis.',
    priority: 0.6,
    draft: false,
  },
  {
    path: '/embed/[tenantId]',
    label: 'Mandanten-Embed',
    summary:
      'Mandantenspezifischer Konfigurator für Partner-Websites. Nicht öffentlich gelistet.',
    priority: 0,
    draft: true,
  },
];

/** Sitemap entries for every public route. */
export function sitemapRoutes(routes = ROUTES) {
  return routes
    .filter((route) => !route.draft)
    .map((route) => ({
      url: `${SITE_URL}${route.path}`,
      lastModified: CONTENT_REVIEWED_AT,
      priority: route.priority,
    }));
}
