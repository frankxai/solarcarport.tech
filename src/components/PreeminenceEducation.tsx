'use client';

import React from 'react';
import { AlertTriangle, Check, FileCheck2, Layers3, Ruler, Scale } from 'lucide-react';
import { pickModule, planningFor, modulesPerBay } from '../../lib/planning.mjs';
import catalogue from '../../data/catalog.observed.json';

/**
 * A proof ledger, not a persuasion section.
 *
 * The previous version was three paragraphs of planning prose over three AI
 * visualisations. This version states what has actually been measured, what
 * has not, and where each measured value comes from. Nothing here is a promise.
 */

type Status = 'measured' | 'open';

interface Gate {
  key: string;
  label: string;
  status: Status;
  statement: string;
  detail: string;
  source: string | null;
  icon: typeof Ruler;
}

const products = catalogue.products as unknown as Array<{ name: string; description: string | null; specs: Record<string, string>; sourceUrl: string; observedAt: string; priceEur: number | null }>;
const picked = pickModule(products);
const fit = picked ? modulesPerBay(picked.dims) : null;
const example = planningFor(products, 2);
const observedDate = new Date(catalogue.observedAt).toLocaleDateString('de-DE');

const GATES: Gate[] = [
  {
    key: 'raster',
    label: 'Raster',
    status: fit ? 'measured' : 'open',
    statement: fit
      ? `${fit.count} Module je Stellplatz auf 5,00 × 2,50 m.`
      : 'Raster rechnerisch nicht belegt.',
    detail: fit && picked
      ? `${fit.columns} Spalten × ${fit.rows} Reihe, Module ${picked.dims.wide.toLocaleString('de-DE')} × ${picked.dims.long.toLocaleString('de-DE')} m, ohne Randabstände. Beispiel: ${example.spots} Stellplätze ergeben ${example.modules} Module, ca. ${example.kwp?.toLocaleString('de-DE', { maximumFractionDigits: 2 })} kWp.`
      : 'Ohne Modulabmessungen wird hier nichts gerechnet.',
    source: picked ? `Katalog: ${picked.product.name}, Stand ${observedDate}` : null,
    icon: Ruler,
  },
  {
    key: 'modul',
    label: 'Modul',
    status: 'measured',
    statement: picked ? `${picked.watts} W je Modul, Glas-Glas bifazial.` : 'Keine Moduldaten im Katalog.',
    detail: 'Leistungsdaten stammen aus dem Shop-Datensatz. Herstellergarantien sind Herstellerangaben, keine Zusage von SolarCarport.',
    source: picked ? picked.product.sourceUrl : null,
    icon: Layers3,
  },
  {
    key: 'tragwerk',
    label: 'Tragwerk',
    status: 'open',
    statement: 'Querschnitt, Spannweite und Lastnachweis fehlen.',
    detail: 'Solange keine Querschnittstabelle und kein Nachweis vorliegen, nennen wir weder Spannweite noch Preis noch Liefertermin.',
    source: null,
    icon: Scale,
  },
  {
    key: 'montage',
    label: 'Montage & Recht',
    status: 'open',
    statement: 'Fundament, Netzanschluss und Genehmigung sind Einzelfall.',
    detail: 'Bodenverhältnisse, Anschlusskapazität und Bauordnungsrecht werden pro Standort geprüft, nicht pauschal zugesagt.',
    source: null,
    icon: AlertTriangle,
  },
];

export const PreeminenceEducation: React.FC = () => {
  const measured = GATES.filter((gate) => gate.status === 'measured').length;

  return (
    <section id="planning" className="border-y border-white/10 bg-slate-950/55 py-16 sm:py-24">
      <div className="section-shell">
        <div className="max-w-3xl">
          <div className="eyebrow">
            <FileCheck2 className="h-4 w-4" /> Prüfpfad
          </div>
          <h2 className="mt-4 text-3xl font-black tracking-[-0.035em] text-white sm:text-5xl">
            {measured} von {GATES.length} Punkten sind belegt. Die anderen nicht.
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
            Jede Zahl auf dieser Seite hat eine Quelle oder sie steht hier nicht. Was noch fehlt, steht
            daneben — mit dem Grund, warum es fehlt.
          </p>
        </div>

        <ol className="mt-9 divide-y divide-white/10 border-y border-white/10">
          {GATES.map((gate) => {
            const Icon = gate.icon;
            const isMeasured = gate.status === 'measured';
            return (
              <li key={gate.key} className="grid gap-4 py-6 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-start sm:gap-6">
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${
                    isMeasured ? 'border-amber-300/40 bg-amber-300/10 text-amber-300' : 'border-white/15 bg-white/[0.03] text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-extrabold text-white">{gate.label}</h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest ${
                        isMeasured ? 'bg-amber-300/15 text-amber-200' : 'bg-white/[0.06] text-slate-400'
                      }`}
                    >
                      {isMeasured ? 'gemessen' : 'offen'}
                    </span>
                  </div>
                  <p className="mt-2 text-sm font-medium text-slate-200">{gate.statement}</p>
                  <p className="mt-1 text-sm leading-6 text-slate-400">{gate.detail}</p>
                  {gate.source ? (
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">
                      Quelle:{' '}
                      {gate.source.startsWith('http') ? (
                        <a href={gate.source} className="underline underline-offset-4 hover:text-slate-300">
                          {gate.source.replace(/^https?:\/\//, '')}
                        </a>
                      ) : (
                        gate.source
                      )}
                    </p>
                  ) : (
                    <p className="mt-2 text-[11px] leading-5 text-slate-500">Keine Quelle vorhanden, weil keine Prüfung vorliegt.</p>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400">
                    {isMeasured ? <Check className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" /> : null}
                    {isMeasured ? 'belegt' : 'nicht belegt'}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-6 max-w-[70ch] text-xs leading-6 text-slate-500">
          Katalogstand {observedDate}, gelesen aus dem Shop. Diese Seite fügt keine Preise, keine
          Erträge und keine Garantien hinzu, die dort nicht stehen.
        </p>
      </div>
    </section>
  );
};
