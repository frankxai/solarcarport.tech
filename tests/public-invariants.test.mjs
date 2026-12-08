/**
 * Prebuild invariants for the public surface of solarcarport.tech.
 *
 * Dependency-free on purpose: this file imports only `node:*` and the repo's plain ESM
 * data modules (src/lib/*.mjs), so it runs in CI and in `prebuild` with no install and
 * no lockfile. That matters on this machine: the RAM gate forbids a local `next build`.
 *
 * Every assertion below was verified by deliberately breaking the thing it guards and
 * watching the suite fail. A test that cannot fail is not a gate.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = (relativePath) => readFileSync(join(root, relativePath), 'utf8');

const { ROUTES, SITE_URL, CONTENT_REVIEWED_AT, sitemapRoutes } = await import(
  '../src/lib/site-routes.mjs'
);
const { buildLlmsText, LLMS_POLICY_NOTE } = await import('../src/lib/llms.mjs');
const { buildStructuredData } = await import('../src/lib/structured-data.mjs');
const { COMPANY } = await import('../src/lib/company-data.mjs');
const { PRODUCT_LINES, CONFLICTS } = await import('../src/lib/product-lines.mjs');

const APP_DIR = 'src/app';

/** Every App Router page on disk, route-group segments removed, dynamic segments kept. */
function pageFiles(dir = APP_DIR) {
  const pages = [];
  for (const entry of readdirSync(join(root, dir))) {
    const relativePath = `${dir}/${entry}`;
    if (statSync(join(root, relativePath)).isDirectory()) {
      pages.push(...pageFiles(relativePath));
    } else if (entry === 'page.tsx') {
      const segments = relativePath
        .split('/')
        .slice(2, -1)
        .filter((segment) => !segment.startsWith('('));
      pages.push({ route: `/${segments.join('/')}`, file: relativePath });
    }
  }
  return pages;
}

/** The page file plus every layout that wraps it, root first. */
function metadataSources(pageFile) {
  const parts = pageFile.split('/');
  const sources = [];
  for (let i = 2; i < parts.length; i += 1) {
    const dir = parts.slice(0, i).join('/');
    for (const candidate of [`${dir}/layout.tsx`, `${dir}/page.tsx`]) {
      if (existsSync(join(root, candidate))) sources.push(candidate);
    }
  }
  return sources;
}

function walk(node, visit) {
  if (!node || typeof node !== 'object') return;
  visit(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((item) => walk(item, visit));
    else walk(value, visit);
  }
}

/** "6.970,-€" -> 6970. German thousands separator, whole euros, no cents published. */
function priceFromToken(token) {
  const match = token.match(/(\d{1,3}(?:\.\d{3})*),-€/);
  assert.ok(match, `price token is not a published German amount: ${JSON.stringify(token)}`);
  return Number(match[1].replace(/\./g, ''));
}

/** Page text -> comparable text. NBSP becomes a space: the 18-module label prints one. */
function normalise(text) {
  return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

const pages = pageFiles();
const filesystemRoutes = pages.map((page) => page.route).sort();
const publishedRoutes = ROUTES.filter((route) => !route.draft);

test('the route registry matches the pages that exist on disk', () => {
  assert.deepEqual(
    ROUTES.map((route) => route.path).sort(),
    filesystemRoutes,
    'src/lib/site-routes.mjs and src/app/**/page.tsx disagree; add or remove the route in both',
  );
  assert.equal(
    new Set(ROUTES.map((route) => route.path)).size,
    ROUTES.length,
    'duplicate route path in src/lib/site-routes.mjs',
  );
});

test('sitemap excludes draft routes and carries a reviewed lastModified', () => {
  const withDraft = [
    ...ROUTES,
    { path: '/entwurf', label: 'Entwurf', summary: 'draft fixture', draft: true },
  ];
  const urls = sitemapRoutes(withDraft).map((entry) => new URL(entry.url).pathname);
  assert.equal(urls.includes('/entwurf'), false, 'a draft route leaked into the sitemap');

  assert.deepEqual(
    urls,
    publishedRoutes.map((route) => route.path),
    'sitemap entries must be exactly the published routes, in registry order',
  );

  for (const entry of sitemapRoutes()) {
    assert.equal(new URL(entry.url).origin, SITE_URL, `wrong origin for ${entry.url}`);
    assert.equal(entry.lastModified, CONTENT_REVIEWED_AT, 'lastModified must be reviewed');
  }

  const sitemapSource = read(`${APP_DIR}/sitemap.ts`);
  assert.match(sitemapSource, /sitemapRoutes/, 'src/app/sitemap.ts must use the shared registry');
  assert.doesNotMatch(
    sitemapSource,
    /lastModified:\s*new Date/,
    'sitemap must not stamp lastModified with the current time',
  );
});

test('every advertised route declares its own canonical; the embed declares noindex', () => {
  for (const { route, file } of pages) {
    const sources = metadataSources(file).map(read).join('\n');
    const registryEntry = ROUTES.find((entry) => entry.path === route);
    assert.ok(registryEntry, `${route} is on disk but missing from the route registry`);

    if (registryEntry.draft) {
      assert.match(
        sources,
        /robots:\s*'noindex[^']*'/,
        `${route} is not advertised, so it must declare robots: 'noindex'`,
      );
      continue;
    }

    const declares = [`canonical: '${route}'`, `canonical: "${route}"`].some((needle) =>
      sources.includes(needle),
    );
    assert.ok(declares, `${route}: no alternates.canonical found in its page or layouts`);
  }
});

test('llms.txt is generated, lists exactly the real route set, and claims nothing extra', () => {
  const text = buildLlmsText();

  for (const route of publishedRoutes) {
    assert.ok(
      text.includes(`](${SITE_URL}${route.path})`),
      `llms.txt is missing the link for ${route.path}`,
    );
  }

  const linked = text
    .split(`](${SITE_URL}`)
    .slice(1)
    .map((chunk) => chunk.slice(0, chunk.indexOf(')')));
  assert.deepEqual(
    [...new Set(linked)].sort(),
    publishedRoutes.map((route) => route.path).sort(),
    'llms.txt page links must equal the published route set',
  );

  assert.ok(text.includes(LLMS_POLICY_NOTE), 'llms.txt must state what it is not');
  assert.match(text, /not a Google ranking signal/i);
  assert.doesNotMatch(text, /rank(ing)? (higher|better)|boost (your )?ranking/i);

  assert.equal(
    existsSync(join(root, 'public/llms.txt')),
    false,
    'public/llms.txt must be gone, otherwise the static file shadows the generated route',
  );

  const routeSource = read(`${APP_DIR}/llms.txt/route.ts`);
  assert.match(routeSource, /buildLlmsText/, 'llms.txt must stay a generated route');
  assert.doesNotMatch(
    routeSource,
    /- \[Home\]/,
    'llms.txt must not fall back to a hardcoded link list',
  );
});

test('JSON-LD carries the Impressum NAP and invents nothing', () => {
  const data = buildStructuredData();
  const graph = data['@graph'];
  const org = graph.find((node) => node['@type'] === 'LocalBusiness');

  assert.ok(org, 'a LocalBusiness node is required');
  assert.equal(org.name, COMPANY.legalName);
  assert.equal(org.name, 'AER GmbH');
  assert.equal(org.address.streetAddress, 'Herrhäuserstr. 11');
  assert.equal(org.address.postalCode, '38723');
  assert.equal(org.address.addressLocality, 'Seesen');
  assert.equal(org.address.addressCountry, 'DE');
  assert.equal(org.email, 'info@solarcarport.tech');
  assert.equal(org.vatID, 'DE458901946');
  assert.match(org.identifier.value, /HRB 212636/);

  // The published phone string carries the German trunk "(0)". The JSON-LD number must
  // be the same digits with only that trunk removed — no digit invented, none dropped.
  assert.equal(
    org.telephone,
    `+49${COMPANY.phoneAsPrinted.replace(/\D/g, '').replace(/^49/, '').replace(/^0/, '')}`,
    'telephone must be the Impressum number with only the national trunk removed',
  );

  for (const forbidden of [
    'openingHours',
    'openingHoursSpecification',
    'geo',
    'priceRange',
    'aggregateRating',
    'review',
  ]) {
    assert.equal(org[forbidden], undefined, `invented field on LocalBusiness: ${forbidden}`);
  }

  const serialised = JSON.stringify(data);
  assert.doesNotMatch(
    serialised,
    /Ivan Albot|Geschäftsführer/,
    'no natural person may be emitted in machine-readable output',
  );
});

test('Service exists for the real offer and carries no price', () => {
  const data = buildStructuredData();
  const graph = data['@graph'];
  const services = graph.filter((node) => node['@type'] === 'Service');

  assert.equal(services.length, 1, 'exactly one Service node is expected');
  assert.equal(services[0].offers, undefined, 'no service fee is published, so no Offer');
  assert.ok(services[0].provider['@id'], 'the Service must point at the LocalBusiness');
});

test('the five real product lines exist, and unpriced lines carry no price at all', () => {
  const data = buildStructuredData();
  const products = data['@graph'].filter((node) => node['@type'] === 'Product');

  assert.deepEqual(
    products.map((product) => product.name).sort(),
    ['ALU-Profile', 'DIY-Bausatz', 'SolarCarport', 'SolarTerrassenüberdachung', 'SolarZaun'],
    'the five published product lines must each have exactly one Product node',
  );

  for (const line of PRODUCT_LINES.filter((entry) => entry.offers.length === 0)) {
    const product = products.find((node) => node.name === line.name);
    assert.equal(
      product.offers,
      undefined,
      `${line.name} has no published price, so it must not carry an offers key`,
    );
    assert.doesNotMatch(
      JSON.stringify(product),
      /"price"/,
      `${line.name} leaked a price with no published source`,
    );
  }
});

test('no Offer exists without a price, and every price traces to a published token', () => {
  const data = buildStructuredData();
  const offers = [];
  walk(data, (node) => {
    if (node['@type'] === 'Offer') offers.push(node);
  });

  assert.ok(offers.length > 0, 'the priced line must produce at least one Offer');

  for (const offer of offers) {
    assert.ok(offer.price !== undefined, 'Offer without a price');
    assert.match(String(offer.price), /^\d+(\.\d+)?$/, 'Offer price must be numeric');
    assert.equal(offer.priceCurrency, 'EUR');
    assert.equal(offer.availability, undefined, 'availability is not published; do not claim it');
  }

  // Every emitted price must equal an amount parsed out of the exact contiguous price
  // token recorded from the page, and the label that sits in a different DOM node must
  // name the same offer. Nothing here claims a contiguous "label price" quote.
  for (const line of PRODUCT_LINES) {
    for (const offer of line.offers) {
      const evidence = offer.priceEvidence;
      assert.ok(evidence, `${offer.name}: offer without price evidence`);

      assert.match(
        evidence.sourceUrl,
        /^https:\/\/www\.solarcarport\.tech\//,
        `${offer.name}: price evidence must come from the operator's published site`,
      );
      assert.match(
        evidence.fetchedAt,
        /^\d{4}-\d{2}-\d{2}$/,
        `${offer.name}: fetchedAt must be the ISO date the page was read`,
      );

      // The token is the money alone, in the operator's published German format.
      assert.match(
        evidence.priceToken,
        /^\d{1,3}(?:\.\d{3})*,-€$/,
        `${offer.name}: priceToken must be a bare published amount, not a sentence`,
      );
      assert.equal(
        Number(offer.price),
        priceFromToken(evidence.priceToken),
        `${offer.name}: emitted price does not match its contiguous price token`,
      );

      // The label is a separate node. Normalising NBSP and space runs must reproduce the
      // offer name exactly — the 18-module label prints a non-breaking space on the page.
      assert.equal(
        normalise(evidence.label),
        offer.name,
        `${offer.name}: evidence label does not match the offer name`,
      );
      assert.doesNotMatch(
        evidence.label,
        /€/,
        `${offer.name}: the label node does not contain the price, so evidence.label must not either`,
      );
      assert.ok(
        evidence.reconstructed.includes(evidence.priceToken),
        `${offer.name}: the reconstruction must carry the exact token`,
      );

      // The regression this correction fixes: a single field named `verbatim` holding a
      // label and a price that the page never prints together.
      assert.equal(
        'verbatim' in evidence,
        false,
        `${offer.name}: evidence must not claim a contiguous verbatim quote`,
      );
      assert.equal(
        'url' in evidence,
        false,
        `${offer.name}: use sourceUrl, so the evidence shape stays explicit`,
      );
    }
  }

  // The two known conflicts must never reach structured data.
  for (const conflict of CONFLICTS) {
    for (const price of conflict.prices) {
      assert.ok(
        offers.every((offer) => Number(offer.price) !== Number(price)),
        `${conflict.item}: unreconciled price ${price} EUR leaked into an Offer`,
      );
    }
  }
});

test('robots.txt allows OAI-SearchBot and makes the GPTBot policy a stated choice', () => {
  const source = read(`${APP_DIR}/robots.ts`);

  assert.match(source, /userAgent:\s*'OAI-SearchBot'/, 'OAI-SearchBot must be explicitly allowed');
  assert.match(source, /userAgent:\s*'GPTBot'/, 'GPTBot needs its own rule, not the wildcard');
  assert.match(source, /deliberately ALLOWED/i, 'the GPTBot policy must be comment-stated');

  const oaiBlock = source.slice(source.indexOf("'OAI-SearchBot'"));
  assert.doesNotMatch(
    oaiBlock.slice(0, 200),
    /disallow:\s*'\/'/,
    'OAI-SearchBot must not be blanket-disallowed',
  );

  const wildcard = source.slice(source.indexOf("'*'"), source.indexOf("'OAI-SearchBot'"));
  assert.doesNotMatch(
    wildcard,
    /disallow:\s*\['\/'\]|disallow:\s*'\/'/,
    'the wildcard must not disallow the whole site',
  );
});
