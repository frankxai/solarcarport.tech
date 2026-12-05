/**
 * The five product lines this property actually talks about, and the price evidence
 * that may or may not accompany them.
 *
 * THE RULE (enforced by tests/public-invariants.test.mjs):
 *   A line gets an `Offer` only when a numeric price is published on the operator's
 *   own public pages. Every offer must carry a `priceEvidence` record naming the URL,
 *   the date it was read, the exact contiguous price token as published, and the label
 *   from the separate DOM node it belongs to. No evidence, no offer. No offer, no
 *   price. A line with no published price still gets a `Product` node — it is a real
 *   product — but it gets no price and no `Offer` at all.
 *
 * WHY THERE IS NO `verbatim` FIELD (corrected 2026-12-05 after review):
 *   The live page does not print the label and the price as one contiguous string. The
 *   label sits in an <a> inside one paragraph, the price in a <p> of its own, roughly
 *   366 characters apart in the served HTML. An earlier revision stored
 *   'Doppel-Carport inkl. 18 PV-Module 7.470,-€' under a field named `verbatim`, which
 *   the page never emits: the 18-module label also prints a non-breaking space
 *   (`Doppel-Carport\u00a0 inkl. 18 PV-Module`), so even the label alone did not match
 *   byte for byte. The field is now `reconstructed`, named for what it is, and it sits
 *   beside `label` and `priceToken`, which are the two exact page strings.
 *
 * WHY THE PRICES COME FROM THE LIVE SITE AND NOT FROM src/components/shop/SolarShop.tsx:
 * The live operator pages publish real prices ("4.470,-€", "6.970,-€", "7.470,-€").
 * The in-repo shop component publishes different numbers (2.900 / 4.400 / 3.200 /
 * 4.900 / 26.500 / 1.490) that match nothing on the live site and cannot be traced to
 * any published source. Emitting those numbers as structured data would publish a price
 * that the operator does not publish anywhere, which is the exact failure this slice is
 * meant to prevent. They are recorded under CONFLICTS, excluded from the graph, and the
 * test fails if any of them ever reaches an Offer.
 *
 * Harvested 2026-12-05 from https://www.solarcarport.tech/SolarCarport.
 */
export const LIVE_SITE = 'https://www.solarcarport.tech';

export const PRODUCT_LINES = [
  {
    id: 'solarcarport',
    name: 'SolarCarport',
    category: 'Solar-Carport-Bausatz aus Aluminium',
    url: `${LIVE_SITE}/SolarCarport`,
    description:
      'Aluminium-Solarcarports für einen oder zwei Stellplätze, geliefert als Bausatz mit bifazialen Glas-Glas-Modulen. Abmessungen, Statik und Lieferumfang werden objektbezogen bestätigt.',
    offers: [
      {
        name: 'Doppel-Carport inkl. 15 PV-Module',
        price: '6970.00',
        url: `${LIVE_SITE}/SolarCarport`,
        priceEvidence: {
          sourceUrl: `${LIVE_SITE}/SolarCarport`,
          fetchedAt: '2026-12-05',
          // Exact text of the label node (an <a> inside the product paragraph).
          label: 'Doppel-Carport inkl. 15 PV-Module',
          // Exact contiguous token of the price node (its own <p>), as rendered.
          priceToken: '6.970,-€',
          // Named as a reconstruction because the page never prints these contiguously.
          reconstructed: 'Doppel-Carport inkl. 15 PV-Module … 6.970,-€',
        },
      },
      {
        name: 'Doppel-Carport inkl. 18 PV-Module',
        price: '7470.00',
        url: `${LIVE_SITE}/SolarCarport`,
        priceEvidence: {
          sourceUrl: `${LIVE_SITE}/SolarCarport`,
          fetchedAt: '2026-12-05',
          // The page prints U+00A0 between "Doppel-Carport" and "inkl." on this card.
          // Kept as an escape so the byte is visible in review and survives an editor.
          label: 'Doppel-Carport\u00a0 inkl. 18 PV-Module',
          priceToken: '7.470,-€',
          reconstructed: 'Doppel-Carport inkl. 18 PV-Module … 7.470,-€',
        },
      },
    ],
  },
  {
    id: 'solarterrasse',
    name: 'SolarTerrassenüberdachung',
    category: 'PV-Terrassenüberdachung',
    url: `${LIVE_SITE}/solarterrassenüberdachung`,
    description:
      'Terrassenüberdachung mit integrierten PV-Modulen, als Wandanschluss oder freistehend geplant. Auf der Betreiberseite ist kein Preis veröffentlicht; die Auslegung erfolgt objektbezogen.',
    // No `offers`: no numeric price is published for this line. Checked 2026-12-05.
    offers: [],
  },
  {
    id: 'alu-profile',
    name: 'ALU-Profile',
    category: 'Aluminium-Tragprofile',
    url: `${LIVE_SITE}/alu-profile`,
    description:
      'Eloxierte Aluminium-Tragprofile für Selbstmontage. Die Betreiberseite nennt den Montageaufwand, aber keinen Preis; es wird hier keiner erfunden.',
    offers: [],
  },
  {
    id: 'solarzaun',
    name: 'SolarZaun',
    category: 'Bifazialer Solarzaun',
    url: `${LIVE_SITE}/solarzaun`,
    description:
      'Vertikale Grundstückseinfriedung mit bifazialen Modulen und beidseitiger Stromerzeugung. Auf der Betreiberseite ist kein Preis veröffentlicht.',
    offers: [],
  },
  {
    id: 'diy-bausatz',
    name: 'DIY-Bausatz',
    category: 'Selbstmontage-Bausatz',
    url: `${LIVE_SITE}/`,
    description:
      'Variante zur Selbstmontage. Die veröffentlichten Bausatz-Preise gehören zu den Carport-Bausätzen der Linie SolarCarport und werden dort genau einmal geführt, nicht hier dupliziert.',
    offers: [],
  },
];

/**
 * Prices and price-like figures that exist in this repository or on the live site but
 * must NOT become an Offer in this slice. Each entry states why. The invariant test
 * asserts that no offer price equals any `price` recorded here.
 */
export const CONFLICTS = [
  {
    line: 'SolarCarport',
    item: 'Einzel-Carport inkl. 12 PV-Module',
    prices: ['4470.00', '4790.00'],
    detail:
      'Two live pages publish two different totals for the same kit: the overview at ' +
      '/SolarCarport says "4.470,-€" while its own detail page at /einzel-solarcarport-12 ' +
      'says "Gesamtpreis 4.790,-€". Neither is emitted until the operator confirms which ' +
      'one is current.',
  },
  {
    line: 'SolarCarport / SolarTerrassenüberdachung / SolarZaun',
    item: 'src/components/shop/SolarShop.tsx priceNetto values',
    prices: ['2900.00', '4900.00', '4400.00', '3200.00', '26500.00', '1490.00'],
    detail:
      'In-repo placeholder prices in the shop component. Unverified against any published ' +
      'source and inconsistent with the live operator pages. Excluded from JSON-LD; the ' +
      'component itself is untouched because rewriting shop copy is out of scope.',
  },
  {
    line: '—',
    item: 'Statisches Gutachten',
    prices: ['1000.00'],
    detail:
      'A published surcharge ("zusätzliche Gebühr von 1.000,-€") for an optional static ' +
      'report, not a product line. No Offer node for a fee that is not its own product.',
  },
];
