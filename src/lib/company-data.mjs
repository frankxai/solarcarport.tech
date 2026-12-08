/**
 * The single source of company identity for this property.
 *
 * Harvested from the operator's own Impressum at
 * https://www.solarcarport.tech/impressum on 2026-12-05 — the only place on this
 * domain where the responsible legal entity is published. Nothing here is inferred,
 * normalised into a different name, or copied from a sibling property.
 *
 * SPELLING DISCREPANCY, recorded on purpose, not corrected:
 *  - The live Impressum renders the street as "Herrhäuserstr. 11" (one compound word).
 *  - The programme brief for this slice writes it as "Herrhäuser Str. 11" (two words).
 *  - An earlier network note expected a third spelling, "Herrnhauserstr."; that string
 *    does not appear anywhere in the live Impressum.
 * The live page wins here. If a future reviewer "tidies" this into a spaced form, the
 * NAP stops matching the page that legally publishes it, which is the whole point of
 * this file. Change the Impressum first, then this value.
 * Cross-property note: the companion property frankxai/aurevia-solar now stores the
 * registered spaced form ("Herrhäuser Str. 11") and records this same discrepancy. The
 * two agree on every other field; the space is the only difference, and it resolves
 * when this domain's Impressum is re-issued with the registered form.
 *
 * ENTITY NAME, resolved by the brand migration (2026-12-08):
 * The repository's visible copy previously named a different legal entity in
 * src/app/layout.tsx (title, description, keywords). The operator ruled that AER is the
 * brand and retired the earlier name; that copy now names AER GmbH, so the visible copy
 * and this file agree. No parent or group relationship between the two is asserted
 * anywhere in this code or in the JSON-LD built from it.
 *
 * Plain ESM on purpose: `tests/public-invariants.test.mjs` imports the same values the
 * JSON-LD emits, with no compiler, no bundler and no dependencies.
 */
export const COMPANY = {
  legalName: 'AER GmbH',
  street: 'Herrhäuserstr. 11',
  postalCode: '38723',
  postalCodeAsPrinted: 'D - 38723',
  city: 'Seesen',
  country: 'DE',
  phoneAsPrinted: '+49 (0) 1590 6261350',
  phoneE164: '+4915906261350',
  email: 'info@solarcarport.tech',
  register: 'Amtsgericht Braunschweig HRB 212636',
  vatId: 'DE458901946',
  source: {
    url: 'https://www.solarcarport.tech/impressum',
    harvestedAt: '2026-12-05',
  },
};

/**
 * The managing director named in the Impressum is deliberately NOT stored here.
 * A natural person's name is not needed for NAP, LocalBusiness, or any machine-readable
 * surface, and this slice carries a hard "no PII" scope rule. The Impressum itself
 * remains the human-readable place where that name is published.
 */
export const COMPANY_ADDRESS_LINES = [
  COMPANY.legalName,
  COMPANY.street,
  `${COMPANY.postalCode} ${COMPANY.city}`,
];
