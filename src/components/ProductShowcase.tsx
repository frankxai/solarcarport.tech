'use client';

import React from 'react';
import Image from 'next/image';
import { ArrowRight, Battery, Building2, Car, Home, PlugZap, Shield, Wrench } from 'lucide-react';
import type { ConfiguratorState } from './configurator/Interactive2DRenderer';
import { pickModule } from '../../lib/planning.mjs';
import catalogue from '../../data/catalog.observed.json';

interface ProductShowcaseProps {
  onSelectCategory: (category: ConfiguratorState['category']) => void;
}

/**
 * The systems section used to list four invented product cards with the same
 * stock image and no source. It now renders components that exist in the shop
 * snapshot, with their real names and specs.
 *
 * No price is shown here on purpose: these are PV Lager shop records, and
 * SolarCarport is not their legal seller. The card links to the source record.
 */

const CATEGORIES: Array<{ id: ConfiguratorState['category']; name: string; detail: string; icon: typeof Car }> = [
  { id: 'single', name: 'Einzelcarport', detail: '1 Stellplatz', icon: Car },
  { id: 'double', name: 'Doppelcarport', detail: '2 Stellplätze', icon: Car },
  { id: 'terrace', name: 'PV-Terrasse', detail: 'Außenraum', icon: Home },
  { id: 'commercial', name: 'Gewerbe & Fuhrpark', detail: '5+ Stellplätze', icon: Building2 },
  { id: 'fence', name: 'Solarzaun', detail: 'Grundstücksgrenze', icon: Shield },
];

type Product = (typeof catalogue.products)[number];

function firstMatching(products: Product[], pattern: RegExp): Product | undefined {
  return products.find((product) => pattern.test(product.name));
}

function components(): Array<{ label: string; product: Product; icon: typeof Car }> {
  const products = catalogue.products as Product[];
  const picked = pickModule(products);
  const rows: Array<{ label: string; product: Product | undefined; icon: typeof Car }> = [
    { label: 'Modul', product: picked?.product, icon: Home },
    { label: 'Speicher', product: firstMatching(products, /speicher/i), icon: Battery },
    { label: 'Wechselrichter', product: firstMatching(products, /wechselrichter|hybrid/i), icon: PlugZap },
    { label: 'Montage', product: firstMatching(products, /aufständ|aufstanderung|montagesystem/i), icon: Wrench },
  ];

  return rows
    .filter((row): row is { label: string; product: Product; icon: typeof Car } => Boolean(row.product))
    .slice(0, 4);
}

function specChips(product: Product): string[] {
  const chips: string[] = [];
  for (const [key, value] of Object.entries(product.specs ?? {})) {
    if (chips.length >= 3) break;
    const short = String(value).length > 34 ? `${String(value).slice(0, 32)}…` : String(value);
    chips.push(`${key}: ${short}`);
  }
  return chips;
}

export const ProductShowcase: React.FC<ProductShowcaseProps> = ({ onSelectCategory }) => {
  const rows = components();

  return (
    <section id="systems" className="py-16 sm:py-24">
      <div className="section-shell">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="eyebrow">Systeme</div>
            <h2 className="mt-3 max-w-[22ch] text-3xl font-black tracking-[-0.04em] text-white sm:text-5xl">
              Ein Tragwerk, das zur Stellplatzreihe passt.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-400 sm:text-base">
              Wählen Sie die Nutzung. Die Komponenten darunter stammen aus dem Lagerkatalog und
              tragen ihre Abmessungen, keine erfundenen Preise.
            </p>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {CATEGORIES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => onSelectCategory(item.id)}
                className="touch-target group rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-left transition hover:border-amber-300/60 hover:bg-white/[0.06]"
              >
                <Icon className="h-5 w-5 text-amber-300" aria-hidden="true" />
                <span className="mt-3 block text-sm font-extrabold text-white">{item.name}</span>
                <span className="mt-1 block text-xs text-slate-400">{item.detail}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-amber-300">
                  Prüfen <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </button>
            );
          })}
        </div>

        {rows.length > 0 ? (
          <div className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <h3 className="text-lg font-extrabold text-white">Verbaute Komponenten</h3>
              <p className="text-xs text-slate-500">Katalogstand {new Date(catalogue.observedAt).toLocaleDateString('de-DE')}</p>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {rows.map(({ label, product, icon: Icon }) => (
                <article
                  key={product.slug}
                  className="flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025]"
                >
                  <div className="relative aspect-[4/3] bg-white/[0.04]">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-contain p-3"
                      />
                    ) : null}
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">{label}</span>
                    <h4 className="mt-2 text-sm font-extrabold leading-snug text-white">{product.name}</h4>
                    <ul className="mt-3 space-y-1 text-xs text-slate-400">
                      {specChips(product).map((chip) => (
                        <li key={chip} className="flex gap-2">
                          <Icon className="mt-0.5 h-3 w-3 shrink-0 text-slate-600" aria-hidden="true" />
                          <span>{chip}</span>
                        </li>
                      ))}
                    </ul>
                    <a
                      href={product.sourceUrl}
                      className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-300 underline underline-offset-4 hover:text-white"
                    >
                      Datensatz im Shop
                    </a>
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-4 text-xs leading-6 text-slate-500">
              Preise erscheinen hier nicht: diese Datensätze gehören zum Lagerkatalog, SolarCarport ist
              nicht deren Verkäufer. Preis und Statik stehen im Angebot.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
};
