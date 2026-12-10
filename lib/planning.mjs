/**
 * Planning arithmetic derived from the real catalogue.
 *
 * The previous configurator assumed "450 W modules" with no source and
 * multiplied a hard-coded price per spot. This module replaces the assumption
 * with a named product from the harvested shop snapshot and shows its working:
 * module dimensions, wattage, and how many fit on one bay.
 *
 * It never returns a euro amount. A price needs a section table, a verified
 * mounting system and a checked structure, none of which exist yet.
 */

const BAY_WIDTH_M = 5.0;
const BAY_DEPTH_M = 2.5;

/** German product copy: decimal comma, two places. */
function de(n) {
  return Number(n).toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function toNumber(value) {
  // "1.762" (German thousands) and "1,762" both mean 1.762 m here.
  const normalised = String(value).replace(/\./g, '.').replace(',', '.');
  const parsed = Number.parseFloat(normalised);
  return Number.isFinite(parsed) ? parsed : null;
}

function dimsFromText(text) {
  if (!text) return null;
  const match = /(\d{1,2}[.,]\d{3})\s*[x×]\s*(\d{1,2}[.,]\d{3})/.exec(text);
  if (!match) return null;
  const a = toNumber(match[1]);
  const b = toNumber(match[2]);
  if (a === null || b === null) return null;
  return { long: Math.max(a, b), wide: Math.min(a, b) };
}

function wattsFromName(name) {
  const match = /(\d{2,3})\s*W\b/i.exec(name);
  return match ? Number.parseInt(match[1], 10) : null;
}

/**
 * The module the site plans with: the lowest-wattage glass-glass module that
 * carries both a wattage in its name and physical dimensions in its copy.
 * Deterministic, so two builds never disagree.
 */
export function pickModule(products) {
  const candidates = [];
  for (const product of products ?? []) {
    const watts = wattsFromName(product.name);
    const dims = dimsFromText(product.description) ?? dimsFromText(Object.values(product.specs ?? {}).join(' '));
    if (watts && dims) candidates.push({ product, watts, dims });
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.watts - b.watts || a.product.name.localeCompare(b.product.name, 'de'));
  return candidates[0];
}

/** Modules that fit on one bay, without edge margins, with the arithmetic visible. */
export function modulesPerBay(dims) {
  if (!dims) return null;
  const rows = Math.floor(BAY_DEPTH_M / dims.long);
  const columns = Math.floor(BAY_WIDTH_M / dims.wide);
  if (rows < 1 || columns < 1) return null;
  return { rows, columns, count: rows * columns };
}

/**
 * @param {Array} products  the harvested catalogue
 * @param {number} spots    number of parking bays
 */
export function planningFor(products, spots) {
  const picked = pickModule(products);
  const safeSpots = Number.isFinite(spots) && spots > 0 ? Math.floor(spots) : 1;

  if (!picked) {
    return {
      spots: safeSpots,
      modules: null,
      kwp: null,
      moduleName: null,
      moduleWatts: null,
      assumptions: 'Kein Modul mit Leistung und Abmessungen im Katalog gefunden. Ohne diese Angabe wird keine Leistung geschätzt.',
    };
  }

  const fit = modulesPerBay(picked.dims);
  if (!fit) {
    return {
      spots: safeSpots,
      modules: null,
      kwp: null,
      moduleName: picked.product.name,
      moduleWatts: picked.watts,
      assumptions: `${picked.product.name} passt rechnerisch nicht auf das Raster ${de(BAY_WIDTH_M)} × ${de(BAY_DEPTH_M)} m.`,
    };
  }

  const modules = safeSpots * fit.count;
  const kwp = Math.round(modules * picked.watts) / 1000;

  return {
    spots: safeSpots,
    modules,
    kwp,
    moduleName: picked.product.name,
    moduleWatts: picked.watts,
    moduleDims: picked.dims,
    perBay: fit,
    sourceUrl: picked.product.sourceUrl,
    observedAt: picked.product.observedAt,
    assumptions: `${fit.columns} × ${fit.rows} Modul je Stellplatz (${de(picked.dims.wide)} × ${de(picked.dims.long)} m, ${picked.watts} W), Raster ${de(BAY_WIDTH_M)} × ${de(BAY_DEPTH_M)} m, ohne Randabstände und ohne Statik.`,
  };
}
