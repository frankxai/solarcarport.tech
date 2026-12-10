'use client';

import React from 'react';
import { ArrowDown, ArrowRight, Building2, Car, MapPin, Ruler, ShieldCheck } from 'lucide-react';
import type { ConfiguratorState } from './configurator/Interactive2DRenderer';

interface HeroProps {
  onStartConfigurator: (category?: ConfiguratorState['category']) => void;
}

/**
 * Beat 1 of the measured-object story: a parking bay, drawn as geometry.
 *
 * There is no photograph and no render here on purpose. The brief forbids a
 * fabricated building, and the four JPEGs in /public are AI visualisations.
 * A dimensioned diagram is the honest still until the section table and real
 * install photographs exist. Every number shown is a planning convention and
 * is labelled as one.
 */
export const Hero: React.FC<HeroProps> = ({ onStartConfigurator }) => {
  return (
    <>
      <section
        id="top"
        className="relative isolate min-h-[100svh] overflow-hidden border-b border-white/10 bg-[#0f1214]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_78%_-10%,rgba(244,241,234,0.16)_0%,rgba(244,241,234,0.04)_34%,transparent_62%)]"
        />

        <svg
          aria-hidden="true"
          viewBox="0 0 1200 700"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none absolute inset-x-0 top-16 h-[42svh] w-full opacity-80 sm:top-auto sm:bottom-0 sm:h-[78svh] lg:left-[38%] lg:w-[62%] lg:opacity-90"
        >
          <defs>
            <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#171b1e" />
              <stop offset="100%" stopColor="#0d1012" />
            </linearGradient>
          </defs>

          <rect x="0" y="300" width="1200" height="400" fill="url(#ground)" />

          {/* one bay, in perspective: 2,50 m deep by 5,00 m wide */}
          <polygon
            points="250,618 950,618 764,360 436,360"
            fill="none"
            stroke="#f4f1ea"
            strokeOpacity="0.82"
            strokeWidth="2.5"
          />

          {/* module grid above the bay, one row per bay pitch */}
          <g stroke="#f4f1ea" strokeOpacity="0.3" strokeWidth="1">
            <line x1="436" y1="360" x2="436" y2="190" />
            <line x1="518" y1="360" x2="518" y2="196" />
            <line x1="600" y1="360" x2="600" y2="200" />
            <line x1="682" y1="360" x2="682" y2="196" />
            <line x1="764" y1="360" x2="764" y2="190" />
            <line x1="436" y1="292" x2="764" y2="292" />
            <line x1="436" y1="226" x2="764" y2="226" />
            <line x1="436" y1="190" x2="764" y2="190" />
          </g>

          {/* bay width dimension, 5,00 m */}
          <g stroke="#e4472b" strokeWidth="1.5" strokeOpacity="0.9">
            <line x1="250" y1="660" x2="950" y2="660" />
            <line x1="250" y1="650" x2="250" y2="670" />
            <line x1="950" y1="650" x2="950" y2="670" />
          </g>
          <text x="600" y="686" textAnchor="middle" fill="#e4472b" fontSize="16" fontFamily="ui-monospace, monospace">
            5,00 m
          </text>

          {/* bay depth dimension, 2,50 m */}
          <g stroke="#e4472b" strokeWidth="1.5" strokeOpacity="0.55">
            <line x1="1000" y1="618" x2="814" y2="360" />
          </g>
          <text x="930" y="486" fill="#e4472b" fontSize="15" fontFamily="ui-monospace, monospace" opacity="0.8">
            2,50 m
          </text>
        </svg>

        <div className="section-shell relative flex min-h-[100svh] items-end pb-12 pt-24 sm:items-center sm:pb-20">
          <div className="max-w-3xl">
            <div className="eyebrow mb-5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Seesen · Planung und Tragwerk
            </div>

            <h1 className="max-w-[14ch] text-[clamp(2.6rem,10vw,5.4rem)] font-black leading-[0.95] tracking-[-0.05em] text-white">
              1 Stellplatz. 2 Stellplätze. So viele Sie haben.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              PV-Überdachung aus Aluminium mit Glas-Glas-Modulen. Sie geben die Stellplätze ein, wir
              zeigen, was darüber passt.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={() => onStartConfigurator('double')}
                className="touch-target inline-flex items-center justify-center gap-3 rounded-full bg-amber-400 px-7 text-base font-extrabold text-slate-950 shadow-[0_18px_45px_rgba(244,170,34,0.22)] transition hover:bg-amber-300"
              >
                Stellplätze eingeben
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
              <a
                href="#systems"
                className="touch-target inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-black/20 px-6 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/10"
              >
                Systeme ansehen
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <p className="mt-3 text-xs text-slate-500">Ohne Anmeldung.</p>

            <div className="mt-8 grid max-w-2xl grid-cols-1 gap-3 border-t border-white/15 pt-5 text-sm text-slate-300 sm:grid-cols-3">
              <div className="flex items-center gap-2.5">
                <Ruler className="h-4 w-4 text-amber-300" /> Raster 2,50 × 5,00 m (Planungsannahme)
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-amber-300" /> Tragwerk nach Prüfung
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 text-amber-300" /> Angebot nach Statik
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-white/10 bg-[#0b1621] py-8 sm:py-10" aria-labelledby="path-title">
        <div className="section-shell">
          <div className="grid gap-4 lg:grid-cols-[0.8fr_1fr_1fr] lg:items-stretch">
            <div className="flex flex-col justify-center py-2">
              <div className="eyebrow">Ihr Projekt</div>
              <h2 id="path-title" className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
                Welcher Standort passt?
              </h2>
            </div>

            <button
              onClick={() => onStartConfigurator('double')}
              className="group min-h-32 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition hover:border-amber-300/50 hover:bg-white/[0.06]"
            >
              <span className="flex items-center justify-between">
                <Car className="h-6 w-6 text-amber-300" aria-hidden="true" />
                <ArrowRight className="h-5 w-5 text-slate-500 transition group-hover:translate-x-1 group-hover:text-amber-300" />
              </span>
              <span className="mt-5 block text-lg font-extrabold text-white">Privat &amp; Wohnen</span>
              <span className="mt-1 block text-sm leading-6 text-slate-400">
                Einzel- oder Doppelcarport, Terrasse und architektonische Überdachung.
              </span>
            </button>

            <button
              onClick={() => onStartConfigurator('commercial')}
              className="group min-h-32 rounded-2xl border border-white/10 bg-white/[0.035] p-5 text-left transition hover:border-sky-300/50 hover:bg-white/[0.06]"
            >
              <span className="flex items-center justify-between">
                <Building2 className="h-6 w-6 text-sky-300" aria-hidden="true" />
                <ArrowRight className="h-5 w-5 text-slate-500 transition group-hover:translate-x-1 group-hover:text-sky-300" />
              </span>
              <span className="mt-5 block text-lg font-extrabold text-white">Gewerbe &amp; Fuhrpark</span>
              <span className="mt-1 block text-sm leading-6 text-slate-400">
                Mehrere Stellplätze, Ladeinfrastruktur und projektbezogene Machbarkeit.
              </span>
            </button>
          </div>
        </div>
      </section>
    </>
  );
};
