import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { pickModule, modulesPerBay, planningFor } from '../lib/planning.mjs';

const snapshot = JSON.parse(
  readFileSync(new URL('../data/catalog.observed.json', import.meta.url), 'utf8'),
);

test('picks a real module from the catalogue, with wattage and dimensions', () => {
  const picked = pickModule(snapshot.products);
  assert.ok(picked, 'expected a module with wattage and dimensions');
  assert.match(picked.product.name, /\d{3}\s*W/);
  assert.ok(picked.watts >= 300 && picked.watts <= 800, `implausible wattage ${picked.watts}`);
  assert.ok(picked.dims.long > picked.dims.wide, 'long side must be larger than wide side');
});

test('one bay fits whole modules only', () => {
  const picked = pickModule(snapshot.products);
  const fit = modulesPerBay(picked.dims);
  assert.ok(fit, 'expected modules to fit on a 5,00 × 2,50 m bay');
  assert.equal(fit.count, fit.rows * fit.columns);
  assert.ok(fit.count >= 1 && fit.count <= 12, `implausible count per bay: ${fit.count}`);
});

test('planning scales linearly with spots and never returns a price', () => {
  const one = planningFor(snapshot.products, 1);
  const four = planningFor(snapshot.products, 4);
  assert.equal(four.modules, one.modules * 4);
  assert.ok(Math.abs(four.kwp - one.kwp * 4) < 1e-9);
  for (const key of ['priceEur', 'price', 'totalEur', 'subtotal', 'vatAmount']) {
    assert.equal(key in one, false, `planning must not carry ${key}`);
  }
});

test('a catalogue with no usable module yields no estimate instead of a guess', () => {
  const result = planningFor([], 2);
  assert.equal(result.kwp, null);
  assert.equal(result.modules, null);
  assert.match(result.assumptions, /keine Leistung/i);
});

test('the estimate is sourced to a product page and a timestamp', () => {
  const result = planningFor(snapshot.products, 2);
  assert.match(result.sourceUrl, /^https:\/\//);
  assert.ok(!Number.isNaN(Date.parse(result.observedAt)));
});
