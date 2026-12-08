/**
 * The JSON-LD graph emitted on every page of this property.
 *
 * Rules this file follows, all asserted by tests/public-invariants.test.mjs:
 *  - NAP is AER GmbH exactly as www.solarcarport.tech/impressum prints it. No invented
 *    phone, no invented opening hours, no geo coordinates, no price range, no review
 *    markup (this site has no review system).
 *  - The managing director's name is not emitted: it is a natural person and this slice
 *    carries a no-PII rule.
 *  - `Service` describes the planning/installation offer. It carries no `Offer`, because
 *    no service fee is published anywhere on the site.
 *  - `Product` exists for all five real lines. `Offer` and `price` exist only for the
 *    lines that publish a numeric price, and each price carries a `priceEvidence` record
 *    of the source URL, the date read, and the exact contiguous price token it was read
 *    from (src/lib/product-lines.mjs). No evidence record claims the label and price are
 *    one contiguous page string — the page separates them.
 *  - The visible copy in src/app/layout.tsx and this graph name the same entity (AER GmbH).
 *    The brand migration retired the previous entity name; nothing here links the two and
 *    no parent/group relationship is asserted. `name` is the Impressum entity, full stop.
 */
import { COMPANY } from './company-data.mjs';
import { SITE_URL } from './site-routes.mjs';
import { PRODUCT_LINES } from './product-lines.mjs';

const ORG_ID = `${SITE_URL}/#organisation`;
const SERVICE_ID = `${SITE_URL}/#planung-montage`;

/**
 * Area served is derived from the published Impressum country and the site's own German
 * legal/technical framing. It is not a marketing territory claim: no list of served
 * cities or states is published, so none is emitted.
 */
const AREA_SERVED = [{ '@type': 'Country', name: 'Deutschland' }];

export function buildStructuredData() {
  const organisation = {
    '@type': 'LocalBusiness',
    '@id': ORG_ID,
    name: COMPANY.legalName,
    url: `${SITE_URL}/`,
    description:
      'Anbieter von Aluminium-Solarcarports, PV-Terrassenüberdachungen, ALU-Profilen, Solarzäunen und DIY-Bausätzen mit Sitz in Seesen.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: COMPANY.street,
      postalCode: COMPANY.postalCode,
      addressLocality: COMPANY.city,
      addressCountry: COMPANY.country,
    },
    telephone: COMPANY.phoneE164,
    email: COMPANY.email,
    vatID: COMPANY.vatId,
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Handelsregister',
      value: COMPANY.register,
    },
    areaServed: AREA_SERVED,
  };

  const planningService = {
    '@type': 'Service',
    '@id': SERVICE_ID,
    name: 'Planung und Montage von Solarcarports und PV-Überdachungen',
    serviceType: 'Planung, Statik und Montage von PV-Überdachungen',
    provider: { '@id': ORG_ID },
    areaServed: AREA_SERVED,
    url: `${SITE_URL}/system-check`,
    description:
      'Objektbezogene Planung, statische Berechnung und Montage von Solarcarports, PV-Terrassen und Solarzäunen. Die Auslegung erfolgt nach Standortprüfung; ein Honorar ist auf der Website nicht veröffentlicht.',
    // No `offers` here on purpose: no service fee is published anywhere on the site.
    // An Offer without a published price would be a false claim.
  };

  const products = PRODUCT_LINES.map((line) => {
    const node = {
      '@type': 'Product',
      '@id': `${SITE_URL}/#produkt-${line.id}`,
      name: line.name,
      category: line.category,
      brand: { '@type': 'Brand', name: COMPANY.legalName },
      url: line.url,
      description: line.description,
    };

    if (line.offers.length === 0) {
      // No published price for this line. No offers key at all — not an empty array —
      // so no consumer can read this as "offer pending".
      return node;
    }

    node.offers = line.offers.map((offer) => ({
      '@type': 'Offer',
      name: offer.name,
      price: offer.price,
      priceCurrency: 'EUR',
      url: offer.url,
      seller: { '@id': ORG_ID },
      // No `availability`, no `priceValidUntil`, no `itemCondition`: none of those are
      // published, and the site states prices as published figures, not promises.
    }));

    return node;
  });

  return {
    '@context': 'https://schema.org',
    '@graph': [organisation, planningService, ...products],
  };
}
