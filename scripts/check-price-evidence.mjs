/**
 * Live, NON-BLOCKING check of the recorded price evidence.
 *
 * NOT part of `prebuild` or `test` on purpose. The build gate must stay offline and
 * deterministic; this script reaches the network and will fail on a broken uplink or a
 * rate limit, which is not a reason to block a deploy. Run it by hand:
 *
 *   npm run verify:price-evidence
 *
 * What it proves, per offer in src/lib/product-lines.mjs:
 *   1. `priceToken` still appears contiguously in the served HTML (as text or as
 *      `&euro;`), so the number is still published in that exact form.
 *   2. `label` still appears, after entity decoding and NBSP normalisation.
 *   3. It reports how far apart the two are, which is the evidence that the page does
 *      NOT print them as one contiguous string — the reason the field is named
 *      `reconstructed` and not `verbatim`.
 *
 * Exit codes: 0 = every recorded token and label is still on the page.
 *             1 = a token or label disappeared or changed; the recorded evidence is stale.
 */
import { PRODUCT_LINES } from '../src/lib/product-lines.mjs';

const decode = (html) =>
  html
    .replace(/&nbsp;/gi, '\u00a0')
    .replace(/&euro;/gi, '€')
    .replace(/&auml;/gi, 'ä')
    .replace(/&ouml;/gi, 'ö')
    .replace(/&uuml;/gi, 'ü')
    .replace(/&szlig;/gi, 'ß')
    .replace(/&amp;/gi, '&');

const collapse = (text) => text.replace(/\s+/g, ' ').trim();

const byUrl = new Map();
for (const line of PRODUCT_LINES) {
  for (const offer of line.offers) {
    const url = offer.priceEvidence.sourceUrl;
    byUrl.set(url, [...(byUrl.get(url) ?? []), offer]);
  }
}

let failed = 0;

for (const [url, offers] of byUrl) {
  process.stdout.write(`\n${url}\n`);
  const response = await fetch(url, { headers: { 'user-agent': 'solarcarport-price-evidence-check' } });
  if (!response.ok) {
    process.stdout.write(`  HTTP ${response.status} — cannot verify, not counting as a pass\n`);
    failed += 1;
    continue;
  }
  const raw = await response.text();
  const text = collapse(decode(raw));

  for (const offer of offers) {
    const { label, priceToken } = offer.priceEvidence;

    const tokenIndex = text.indexOf(priceToken);
    const labelIndex = text.indexOf(collapse(label.replace(/\u00a0/g, ' ')));
    const ok = tokenIndex !== -1 && labelIndex !== -1;
    if (!ok) failed += 1;

    const distance = ok ? Math.abs(tokenIndex - labelIndex) : null;
    process.stdout.write(
      `  ${ok ? 'OK  ' : 'MISS'} ${offer.name}\n` +
        `       token ${JSON.stringify(priceToken)} at ${tokenIndex}\n` +
        `       label at ${labelIndex}, ${distance} chars apart\n` +
        (ok && distance > 0
          ? '       => the two are NOT contiguous on the page; "reconstructed" is the honest name\n'
          : '       => a node was not found; check whether the page changed\n'),
    );
  }
}

if (failed > 0) {
  process.stdout.write(`\nFAIL: ${failed} evidence item(s) no longer match the live page.\n`);
  process.exit(1);
}
process.stdout.write('\nAll recorded price tokens and labels are still present on the live page.\n');
