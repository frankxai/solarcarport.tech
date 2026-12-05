import { COMPANY } from './company-data.mjs';
import { ROUTES, SITE_URL } from './site-routes.mjs';
import { PRODUCT_LINES } from './product-lines.mjs';

/**
 * llms.txt is generated from the app's own route set, never hand-maintained. The static
 * public/llms.txt it replaces drifted from the app: it listed only seven paths and was
 * edited by hand whenever a route changed.
 *
 * WHAT IT IS: a documentation convention for agents that read a site before answering
 * about it. WHAT IT IS NOT: a Google ranking signal. Google states that it ignores
 * llms.txt and that no special "AI markup" is required. Do not sell it as one.
 */
export const LLMS_POLICY_NOTE =
  'llms.txt is a documentation convention for AI agents; it is not a Google ranking signal and Google does not use it for ranking.';

/** Same link set as the sitemap, in the same order, with a one-line purpose each. */
export function buildLlmsText(routes = ROUTES) {
  const published = routes.filter((route) => !route.draft);
  const pricedLines = PRODUCT_LINES.filter((line) => line.offers.length > 0);
  const unpricedLines = PRODUCT_LINES.filter((line) => line.offers.length === 0);

  const lines = [
    '# solarcarport.tech',
    '',
    `> ${LLMS_POLICY_NOTE}`,
    '',
    `${COMPANY.legalName}, ${COMPANY.street}, ${COMPANY.postalCode} ${COMPANY.city}, Deutschland.`,
    'Anbieter von Aluminium-Solarcarports, PV-Terrassenüberdachungen, ALU-Profilen, Solarzäunen und DIY-Bausätzen.',
    '',
    '## Seiten',
    '',
    ...published.map(
      (route) => `- [${route.label}](${SITE_URL}${route.path}): ${route.summary}`,
    ),
    '',
    '## Produktlinien',
    '',
    ...PRODUCT_LINES.map((line) => `- ${line.name}: ${line.url}`),
    '',
    '## Veröffentlichte Preise',
    '',
    ...pricedLines.flatMap((line) =>
      line.offers.map(
        (offer) => `- ${offer.name}: ${offer.price} EUR — ${offer.priceEvidence.sourceUrl}`,
      ),
    ),
    '',
    '## Ohne veröffentlichten Preis',
    '',
    ...unpricedLines.map((line) => `- ${line.name}: kein Preis veröffentlicht.`),
    '',
    '## Kontakt',
    '',
    `- Telefon: ${COMPANY.phoneAsPrinted}`,
    `- E-Mail: ${COMPANY.email}`,
    `- Impressum: ${COMPANY.source.url}`,
    '',
  ];

  return lines.join('\n');
}
