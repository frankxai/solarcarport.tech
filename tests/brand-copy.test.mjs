/**
 * Brand-copy gate: the retired entity name must not come back into rendered copy.
 *
 * The operator ruled that AER is the brand and retired the earlier entity name from
 * this property's visible copy (2026-12-08). This test is the thing that keeps it
 * retired: it scans the site's rendered sources (src/) for the retired name and fails
 * if it reappears.
 *
 * Dependency-free on purpose, like the rest of the suite: node:* only, no install, no
 * bundler. It runs in `prebuild` and in CI.
 *
 * Deliberately NOT flagged (the open [DECISION] items — see PR #16):
 *  - partner / wholesale identifiers: RIAL-PARTNER-DEMO, rialWholesaleAccountNo,
 *    NEXT_PUBLIC_RIAL_PARTNER_ID, and the RIAL-<region>-#### account numbers;
 *  - rialenergy.de URLs, which are domain-dependent and stay as they are;
 *  - the mock tenant named "RIAL Energy Werksvertretung", which models a wholesale
 *    partner rather than this property's own brand.
 * These are stripped from each line before the check, so the gate stays about brand
 * copy while the identifiers keep working.
 *
 * Scope: src/ only. data/ and docs/ hold source notes and strategy documents, not
 * rendered brand copy, and are out of this gate.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const SRC = 'src';
const EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs']);

/** Exact substrings that are allowed to contain the retired name. Stripped, not ignored. */
const ALLOWED = [
  /RIAL Energy Werksvertretung/g,
  /NEXT_PUBLIC_RIAL_PARTNER_ID/g,
  /RIAL-PARTNER-DEMO/g,
  /RIAL-DE-[A-Z]{2}-\d{4}/g,
  /RIAL-HQ-\d{4}/g,
  /RIAL-GUEST-\d{4}/g,
  /RIAL-\$\{.*?\}-\d{4}/g,
  /rialWholesaleAccountNo/g,
  /rialenergy\.de/g,
];

function walk(dir) {
  const files = [];
  for (const entry of readdirSync(join(root, dir))) {
    const relativePath = `${dir}/${entry}`;
    if (statSync(join(root, relativePath)).isDirectory()) files.push(...walk(relativePath));
    else if (EXTENSIONS.has(extname(entry))) files.push(relativePath);
  }
  return files;
}

/** Remove the deliberate exceptions, then report what the retired name still touches. */
function offendingLines(source) {
  const found = [];
  source.split('\n').forEach((line, index) => {
    const stripped = ALLOWED.reduce((text, pattern) => text.replace(pattern, ''), line);
    // Word-boundary anchored so ordinary words that share the letters (Material,
    // industrial) are not false positives.
    if (/\bRIAL\b/.test(stripped) || /RIAL\s+Energy/i.test(stripped)) {
      found.push({ line: index + 1, text: line.trim() });
    }
  });
  return found;
}

test('rendered brand copy never names the retired entity', () => {
  const offenders = [];
  for (const file of walk(SRC)) {
    for (const hit of offendingLines(readFileSync(join(root, file), 'utf8'))) {
      offenders.push(`${file}:${hit.line}: ${hit.text}`);
    }
  }

  assert.deepEqual(
    offenders,
    [],
    `the retired entity name is back in rendered copy:\n${offenders.join('\n')}`,
  );
});

test('the [DECISION] identifiers are still present, so the gate is not passing by deletion', () => {
  // If someone "fixes" this gate by deleting the partner identifiers, that is a silent
  // behaviour change, not a brand rename. Pin them so it fails loudly instead.
  const partnerWidget = readFileSync(join(root, `${SRC}/app/partner-widget/page.tsx`), 'utf8');
  const mockTenants = readFileSync(join(root, `${SRC}/data/mockTenants.ts`), 'utf8');

  assert.match(partnerWidget, /RIAL-PARTNER-DEMO/, 'the demo partner identifier must survive');
  assert.match(partnerWidget, /rialWholesaleAccountNo/, 'the wholesale account field must survive');
  assert.match(mockTenants, /rialWholesaleAccountNo/, 'mock tenant accounts must survive');
  assert.match(
    mockTenants,
    /RIAL Energy Werksvertretung/,
    'the wholesale-partner tenant name is a [DECISION] item, not brand copy to rewrite',
  );
});
