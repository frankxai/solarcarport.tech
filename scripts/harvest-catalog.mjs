#!/usr/bin/env node
/**
 * Harvest the public PV Lager catalogue from the live Odoo 19 storefront.
 *
 * Why a harvester and not a hand-written fixture: a storefront must render what
 * the shop actually has, with a timestamp, or it is fiction. This reads only
 * what the shop already publishes to any visitor (schema.org JSON-LD), records
 * when it read it, and refuses to invent a SKU or a stock level.
 *
 * Output: data/catalog.observed.json
 *
 *   pnpm run harvest            (or: node scripts/harvest-odoo-catalog.mjs)
 *
 * Every field is either read from the page or null. `skuStatus: "missing"` is
 * the truth for this shop today: the product pages carry no default_code.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(REPO, "data/catalog.observed.json");
const BASE = "https://pvlager.com";
const PAGES = ["/shop", "/shop/page/2"];
const CONCURRENCY = 4;
const TIMEOUT_MS = 20000;

function ldBlocks(html) {
  const out = [];
  const re = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html)) !== null) {
    try {
      out.push(JSON.parse(m[1]));
    } catch {
      /* a malformed block is skipped, not repaired */
    }
  }
  return out;
}

function graphOf(blocks) {
  const nodes = [];
  for (const block of blocks) {
    if (Array.isArray(block?.["@graph"])) nodes.push(...block["@graph"]);
    else if (block) nodes.push(block);
  }
  return nodes;
}

async function get(url) {
  const res = await fetch(url, {
    headers: {
      "user-agent": "starlight-catalogue-harvest/1.0 (+storefront projection)",
      accept: "text/html",
    },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

function listingUrls(html) {
  const urls = new Set();
  for (const node of graphOf(ldBlocks(html))) {
    if (node?.["@type"] !== "ItemList") continue;
    for (const item of node.itemListElement ?? []) {
      if (typeof item?.url === "string") urls.add(item.url);
    }
  }
  // Fallback for a page whose JSON-LD is trimmed: read the tile anchors.
  if (urls.size === 0) {
    const re = /href="(https?:\/\/[^"]*\/shop\/[^"]+|\/shop\/[^"]+)"/g;
    let m;
    while ((m = re.exec(html)) !== null) {
      const href = m[1];
      if (!/\/(cart|wishlist|page)\b/.test(href)) {
        urls.add(href.startsWith("http") ? href : BASE + href);
      }
    }
  }
  return [...urls];
}

function parseSpecs(description) {
  if (!description) return {};
  const specs = {};
  for (const line of description.split(/\n+/)) {
    const m = /^\s*([A-Za-zÃ„Ã–ÃœÃ¤Ã¶Ã¼ÃŸ/][^:]{1,40}):\s*(.+)$/.exec(line);
    if (!m) continue;
    const key = m[1].trim();
    const value = m[2].trim().slice(0, 160);
    if (value.length > 0) specs[key] = value;
  }
  return specs;
}

function slugOf(url) {
  try {
    const { pathname } = new URL(url);
    const last = pathname.replace(/\/+$/, "").split("/").pop() ?? "";
    return last.replace(/-\d+$/, "") || last;
  } catch {
    return url;
  }
}

async function productRecord(url, seenAt) {
  const html = await get(url);
  const nodes = graphOf(ldBlocks(html));
  const product = nodes.find((n) => n?.["@type"] === "Product");
  if (!product) return null;

  const offer = Array.isArray(product.offers) ? product.offers[0] : product.offers;
  const price = typeof offer?.price === "number" ? offer.price : null;
  const image = Array.isArray(product.image) ? product.image[0] : product.image ?? null;
  const description = typeof product.description === "string" ? product.description : null;
  const sku = typeof product.sku === "string" && product.sku.trim() ? product.sku.trim() : null;

  return {
    odooSlugId: slugOf(url),
    slug: slugOf(url),
    name: typeof product.name === "string" ? product.name : slugOf(url),
    sourceUrl: url,
    sku,
    skuStatus: sku ? "present" : "missing",
    priceEur: price,
    currency: typeof offer?.priceCurrency === "string" ? offer.priceCurrency : "EUR",
    priceSource: price === null ? null : "shop-json-ld",
    image,
    description,
    specs: parseSpecs(description),
    stockStatus: "unobserved",
    observedAt: seenAt,
  };
}

async function mapLimit(items, limit, fn) {
  const out = [];
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        const value = await fn(items[index], index);
        if (value) out.push(value);
      } catch (err) {
        out.push({ error: err instanceof Error ? err.message : String(err), sourceUrl: items[index] });
      }
    }
  });
  await Promise.all(workers);
  return out;
}

const startedAt = new Date().toISOString();
const urls = new Set();
for (const page of PAGES) {
  try {
    const html = await get(BASE + page);
    for (const url of listingUrls(html)) urls.add(url);
  } catch (err) {
    console.warn(`harvest: listing ${page} failed: ${err.message}`);
  }
}

const list = [...urls];
const records = await mapLimit(list, CONCURRENCY, (url) => productRecord(url, startedAt));
const products = records
  .filter((r) => r && !("error" in r))
  .sort((a, b) => a.name.localeCompare(b.name, "de"));
const failures = records.filter((r) => r && "error" in r);

const payload = {
  schema: "starlight.catalog-observation.v1",
  source: BASE,
  observedAt: startedAt,
  generatedAt: new Date().toISOString(),
  method:
    "Read the shop's published schema.org JSON-LD from /shop and /shop/page/2, then each product page. Only public data. No SKU or stock level is inferred: a product without default_code is recorded as skuStatus=missing.",
  pages: PAGES,
  productCount: products.length,
  skuPresent: products.filter((p) => p.skuStatus === "present").length,
  pricedProducts: products.filter((p) => p.priceEur !== null).length,
  failures: failures.map((f) => ({ sourceUrl: f.sourceUrl, error: f.error })),
  products,
};

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(payload, null, 2) + "\n", "utf8");

console.log(
  `harvest: ${payload.productCount} products, ${payload.skuPresent} with SKU, ` +
    `${payload.pricedProducts} priced, ${payload.failures.length} failed â†’ ${OUT}`,
);

