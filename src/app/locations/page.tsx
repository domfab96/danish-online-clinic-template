/**
 * src/app/locations/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Locations & Kiosks — Server Component page.
 *
 * Sections:
 *  1. <PageHeader>          — title, subtitle, live system-status bar
 *  2. <MapPlaceholder>      — stylised Denmark SVG map with location pins
 *  3. <LocationsClient>     — interactive search / filter / QR modal (client)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import {
  MapPin,
  Hospital,
  Building2,
  Cpu,
  Phone,
  ArrowRight,
} from 'lucide-react';

import { MOCK_LOCATIONS } from '@/data/locations';
import { cn }             from '@/lib/utils';
import LocationsClient    from '@/components/sections/LocationsClient';

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title:       'Klinikker & Kiosker',
  description:
    'Find din nærmeste hospital, klinik eller selvbetjeningskiosk i hele ' +
    'Danmark. Se live ventetider og generer et QR-kode til instant check-in.',
};

/* ─── Map pin data ───────────────────────────────────────────────────────── */

const MAP_PINS = [
  { id: 'loc_001', city: 'København', x: 178, y: 218, wait: 12, type: 'hospital' as const },
  { id: 'loc_002', city: 'Aarhus',    x: 120, y: 148, wait: 28, type: 'kiosk'    as const },
  { id: 'loc_003', city: 'Odense',    x: 118, y: 230, wait:  5, type: 'hospital' as const },
  { id: 'loc_004', city: 'Aalborg',   x: 118, y:  66, wait: 15, type: 'hospital' as const },
  { id: 'loc_005', city: 'Kbh. V',   x: 174, y: 222, wait:  0, type: 'clinic'   as const },
  { id: 'loc_006', city: 'Aarhus Ø', x: 126, y: 152, wait:  7, type: 'kiosk'    as const },
];

function pinColor(type: 'hospital' | 'clinic' | 'kiosk', wait: number, isOpen: boolean) {
  if (!isOpen) return '#94a3b8';
  if (type === 'hospital') return '#0053a2';
  if (type === 'kiosk')    return '#2d6c4d';
  return '#0068c8';
}

/* ─── Sub-components (Server) ────────────────────────────────────────────── */

function PageHeader({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  return (
    <div className="border-b border-border bg-white">
      <div className="container-page py-10 md:py-14">

        <nav aria-label="Brødkrumme" className="mb-5">
          <ol className="flex items-center gap-1.5 text-xs text-slate-400" role="list">
            <li><a href="/" className="hover:text-slate-700 transition-colors">Hjem</a></li>
            <li aria-hidden="true"><ArrowRight size={10} /></li>
            <li aria-current="page" className="text-slate-700 font-medium">Lokationer</li>
          </ol>
        </nav>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">{t('locations.title')}</p>
            <h1 className="section-title">{t('locations.title')}</h1>
            <p className="section-subtitle">{t('locations.subtitle')}</p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0" aria-label="Systemstatus" role="status">
            {[
              { label: '3 hospitaler åbne', color: 'badge-blue' },
              { label: '2 kiosker aktive',  color: 'badge-sage' },
              { label: '1 klinik lukket',   color: 'badge-slate' },
            ].map(({ label, color }) => (
              <span key={label} className={color}>{label}</span>
            ))}
          </div>
        </div>

        <dl className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
          {[
            { icon: <Hospital  size={12} aria-hidden="true" />, label: 'Hospital', color: 'text-nordic-700' },
            { icon: <Building2 size={12} aria-hidden="true" />, label: 'Klinik',   color: 'text-nordic-600' },
            { icon: <Cpu       size={12} aria-hidden="true" />, label: 'Kiosk',    color: 'text-sage-600'   },
          ].map(({ icon, label, color }) => (
            <div key={label} className="flex items-center gap-1.5">
              <dt className={cn('flex items-center gap-1', color)}>{icon}</dt>
              <dd>{label}</dd>
            </div>
          ))}
          <span aria-hidden="true" className="text-slate-200">|</span>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="status-dot-green" aria-hidden="true" /> Åben
            </span>
            <span className="flex items-center gap-1.5">
              <span className="status-dot-slate" aria-hidden="true" /> Lukket
            </span>
          </div>
        </dl>
      </div>
    </div>
  );
}

function MapPlaceholder() {
  const locById = Object.fromEntries(MOCK_LOCATIONS.map((l) => [l.id, l]));

  return (
    <section aria-label="Kortvisning af lokationer i Danmark" className="bg-slate-100 border-b border-border">
      <div className="container-page py-8">
        <div className="overflow-hidden rounded-2xl border border-border bg-white shadow-soft-sm">

          <div className="relative flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 h-64 sm:h-80 overflow-hidden">
            <div aria-hidden="true" className="absolute inset-0 bg-grid-subtle opacity-60" />

            <svg
              aria-hidden="true"
              viewBox="0 0 240 300"
              className="absolute h-full max-h-72 w-auto opacity-10"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
            >
              <path
                d="M80,20 L100,15 L120,22 L130,40 L125,70 L130,100 L128,130 L122,160 L118,200 L115,240 L110,270 L100,285 L88,280 L80,260 L78,230 L80,200 L76,170 L72,140 L68,110 L70,80 L72,50 Z"
                stroke="#334155" strokeWidth="2"
              />
              <path
                d="M110,225 L135,218 L145,228 L140,242 L122,248 L110,240 Z"
                stroke="#334155" strokeWidth="1.5"
              />
              <path
                d="M150,195 L195,185 L210,200 L205,230 L185,248 L162,252 L148,238 L148,215 Z"
                stroke="#334155" strokeWidth="1.5"
              />
            </svg>

            {MAP_PINS.map((pin) => {
              const loc   = locById[pin.id];
              const color = pinColor(pin.type, pin.wait, loc?.isOpen ?? true);
              return (
                <a
                  key={pin.id}
                  href={`#${pin.id}`}
                  aria-label={`${pin.city} — ${pin.wait > 0 ? `${pin.wait} min ventetid` : 'lukket'}`}
                  className="absolute group flex flex-col items-center transition-transform hover:scale-110 focus-visible:scale-110 focus-visible:outline-none"
                  style={{
                    left: `${(pin.x / 240) * 100}%`,
                    top:  `${(pin.y / 300) * 100}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <span
                    className="block h-3.5 w-3.5 rounded-full border-2 border-white shadow-soft-sm"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <span className="mt-1 rounded-md bg-slate-900/90 px-2 py-0.5 text-[10px] font-medium text-white whitespace-nowrap opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity pointer-events-none">
                    {pin.city}
                    {pin.wait > 0 && <span className="ml-1 opacity-60">· {pin.wait} min</span>}
                  </span>
                </a>
              );
            })}

            <p className="absolute bottom-2 right-3 text-[10px] text-slate-400">
              Illustrativ kortvisning · Ikke til navigation
            </p>
          </div>

          <div className="grid grid-cols-2 divide-x divide-border border-t border-border sm:grid-cols-4">
            {[
              { icon: Hospital,  value: '4',    label: 'Hospitaler' },
              { icon: Building2, value: '1',    label: 'Klinikker'  },
              { icon: Cpu,       value: '2',    label: 'Kiosker'    },
              { icon: Phone,     value: '1813', label: 'Akutlinje'  },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center gap-1 px-4 py-4 text-center">
                <Icon size={16} className="text-nordic-600" aria-hidden="true" />
                <span className="text-lg font-bold text-slate-900">{value}</span>
                <span className="text-xs text-slate-500">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function LocationsPage() {
  const t = await getTranslations();

  return (
    <>
      <PageHeader t={t} />
      <MapPlaceholder />
      <LocationsClient locations={MOCK_LOCATIONS} />
    </>
  );
}
