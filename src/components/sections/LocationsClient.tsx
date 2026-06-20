'use client';

/**
 * src/components/sections/LocationsClient.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client Component — owns all interactivity for the Locations page:
 *   • Search input (filters by name, city, address)
 *   • Type-filter tabs (All / Hospital / Clinic / Kiosk)
 *   • QR Check-in modal (generated per location)
 *
 * Receives the full locations array from the Server Component parent so the
 * page-level fetch stays server-side.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Phone,
  Clock,
  X,
  QrCode,
  ArrowUpRight,
  CheckCircle,
  Building2,
  Hospital,
  Cpu,
  Filter,
  Navigation,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Location, LocationType } from '@/data/locations';

/* ─── Types ──────────────────────────────────────────────────────────────── */

interface QRToken {
  token:    string;
  location: string;
  expiry:   string;  // "HH:MM"
}

type FilterType = LocationType | 'all';

interface FilterTab {
  value: FilterType;
  label: string;
  icon:  React.ReactNode;
}

/* ─── Helpers ────────────────────────────────────────────────────────────── */

function waitBadgeClass(wait: number, isOpen: boolean): string {
  if (!isOpen) return 'badge-slate';
  if (wait <= 10) return 'badge-sage';
  if (wait <= 25) return 'badge-amber';
  return 'badge-red';
}

function capacityLabel(capacity: Location['capacity']): string {
  return { low: 'Lav', moderate: 'Moderat', high: 'Høj' }[capacity];
}

function capacityBarWidth(capacity: Location['capacity']): string {
  return { low: 'w-1/3', moderate: 'w-2/3', high: 'w-full' }[capacity];
}

function capacityBarColor(capacity: Location['capacity']): string {
  return {
    low:      'bg-emerald-500',
    moderate: 'bg-amber-400',
    high:     'bg-red-500',
  }[capacity];
}

function typeIcon(type: LocationType): React.ReactNode {
  const cls = 'shrink-0';
  if (type === 'hospital') return <Hospital size={14} className={cls} aria-hidden="true" />;
  if (type === 'clinic')   return <Building2 size={14} className={cls} aria-hidden="true" />;
  return                          <Cpu       size={14} className={cls} aria-hidden="true" />;
}

function typeLabel(type: LocationType): string {
  return { hospital: 'Hospital', clinic: 'Klinik', kiosk: 'Kiosk' }[type];
}

/** Generates a mock 30-minute QR token client-side (replace with API call in prod) */
function generateQRToken(locationId: string): QRToken {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const seg   = (n: number) =>
    Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  const expiry = new Date(Date.now() + 30 * 60 * 1000);
  const hh     = expiry.getHours().toString().padStart(2, '0');
  const mm     = expiry.getMinutes().toString().padStart(2, '0');
  return {
    token:    `SDK-${new Date().getFullYear()}-${seg(3)}-${seg(4)}-${locationId.slice(-1).toUpperCase()}`,
    location: locationId,
    expiry:   `${hh}:${mm}`,
  };
}

/* ─── QR Modal ───────────────────────────────────────────────────────────── */

function QRModal({
  locationName,
  qr,
  onClose,
}: {
  locationName: string;
  qr: QRToken;
  onClose: () => void;
}) {
  const STEPS = [
    'Ankom til kioskstationen',
    'Hold telefonen op til scanneren',
    'Check-in bekræftes automatisk',
  ];

  return (
    /* Backdrop */
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" aria-hidden="true" />

      {/* Panel */}
      <div className="relative w-full max-w-sm rounded-2xl bg-white shadow-soft-xl animate-slide-up">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 id="qr-modal-title" className="text-base font-semibold text-slate-900">
              QR Check-in kode
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 truncate max-w-[220px]">
              {locationName}
            </p>
          </div>
          <button
            onClick={onClose}
            className="btn-ghost btn-sm -mr-1"
            aria-label="Luk QR-kode modal"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 text-center">
          {/* Simulated QR code — replace with a real QR library (qrcode.react) in prod */}
          <div
            className="mx-auto mb-4 flex h-44 w-44 items-center justify-center rounded-xl bg-slate-900 p-3"
            aria-label={`QR kode: ${qr.token}`}
            role="img"
          >
            <svg viewBox="0 0 160 160" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
              <rect width="160" height="160" fill="#0f172a" />
              {/* Finder patterns */}
              <rect x="10" y="10" width="50" height="50" rx="4" fill="none" stroke="white" strokeWidth="4"/>
              <rect x="20" y="20" width="30" height="30" rx="2" fill="white"/>
              <rect x="100" y="10" width="50" height="50" rx="4" fill="none" stroke="white" strokeWidth="4"/>
              <rect x="110" y="20" width="30" height="30" rx="2" fill="white"/>
              <rect x="10" y="100" width="50" height="50" rx="4" fill="none" stroke="white" strokeWidth="4"/>
              <rect x="20" y="110" width="30" height="30" rx="2" fill="white"/>
              {/* Data modules */}
              <rect x="70" y="10" width="8" height="8" fill="white"/><rect x="82" y="10" width="8" height="8" fill="white"/>
              <rect x="70" y="22" width="8" height="8" fill="white"/><rect x="82" y="22" width="8" height="8" fill="white"/>
              <rect x="70" y="70" width="8" height="8" fill="white"/><rect x="82" y="70" width="8" height="8" fill="white"/>
              <rect x="94" y="70" width="8" height="8" fill="white"/><rect x="106" y="70" width="8" height="8" fill="white"/>
              <rect x="118" y="70" width="8" height="8" fill="white"/><rect x="130" y="70" width="8" height="8" fill="white"/>
              <rect x="70" y="82" width="8" height="8" fill="white"/><rect x="94" y="82" width="8" height="8" fill="white"/>
              <rect x="118" y="82" width="8" height="8" fill="white"/>
              <rect x="70" y="94" width="8" height="8" fill="white"/><rect x="82" y="94" width="8" height="8" fill="white"/>
              <rect x="106" y="94" width="8" height="8" fill="white"/><rect x="130" y="94" width="8" height="8" fill="white"/>
              <rect x="70" y="106" width="8" height="8" fill="white"/><rect x="94" y="106" width="8" height="8" fill="white"/>
              <rect x="118" y="106" width="8" height="8" fill="white"/>
              <rect x="70" y="118" width="8" height="8" fill="white"/><rect x="82" y="118" width="8" height="8" fill="white"/>
              <rect x="94" y="118" width="8" height="8" fill="white"/><rect x="130" y="118" width="8" height="8" fill="white"/>
              <rect x="70" y="130" width="8" height="8" fill="white"/><rect x="106" y="130" width="8" height="8" fill="white"/>
              <rect x="118" y="130" width="8" height="8" fill="white"/>
              <rect x="70" y="142" width="8" height="8" fill="white"/><rect x="82" y="142" width="8" height="8" fill="white"/>
              <rect x="94" y="142" width="8" height="8" fill="white"/><rect x="118" y="142" width="8" height="8" fill="white"/>
              <rect x="130" y="142" width="8" height="8" fill="white"/>
            </svg>
          </div>

          {/* Token */}
          <p className="font-mono text-sm font-semibold tracking-wider text-slate-900">
            {qr.token}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Udløber kl. {qr.expiry} · Vis ved kiosken
          </p>

          {/* Steps */}
          <ol className="mt-5 flex flex-col gap-2 text-left" aria-label="Instruktioner">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-sm text-slate-700">
                <span
                  className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-nordic-50 text-xs font-bold text-nordic-700 ring-1 ring-nordic-200"
                  aria-hidden="true"
                >
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>

          {/* GDPR note */}
          <p className="mt-5 rounded-lg bg-sage-50 px-3 py-2 text-xs leading-relaxed text-sage-700 ring-1 ring-sage-100">
            🔒 Koden er krypteret og éngangsbrug. Den slettes automatisk efter check-in.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */

interface Props {
  locations: Location[];
}

export default function LocationsClient({ locations }: Props) {
  const [search,     setSearch]     = useState('');
  const [activeType, setActiveType] = useState<FilterType>('all');
  const [qrModal,    setQrModal]    = useState<{ loc: Location; token: QRToken } | null>(null);

  /* Filter tabs definition */
  const TABS: FilterTab[] = [
    { value: 'all',      label: 'Alle',      icon: <Filter size={13} aria-hidden="true" /> },
    { value: 'hospital', label: 'Hospitaler', icon: <Hospital size={13} aria-hidden="true" /> },
    { value: 'clinic',   label: 'Klinikker', icon: <Building2 size={13} aria-hidden="true" /> },
    { value: 'kiosk',    label: 'Kiosker',   icon: <Cpu size={13} aria-hidden="true" /> },
  ];

  /* Derived filtered list */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return locations.filter((loc) => {
      const matchesType   = activeType === 'all' || loc.type === activeType;
      const matchesSearch =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        loc.city.toLowerCase().includes(q) ||
        loc.address.toLowerCase().includes(q) ||
        loc.postcode.includes(q);
      return matchesType && matchesSearch;
    });
  }, [locations, search, activeType]);

  /* Open QR modal */
  const openQR = useCallback((loc: Location) => {
    setQrModal({ loc, token: generateQRToken(loc.id) });
  }, []);

  return (
    <>
      {/* ── Controls bar ─────────────────────────────────────────────────── */}
      <div className="sticky top-16 z-30 border-b border-border bg-white/90 backdrop-blur-md">
        <div className="container-page py-3">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

            {/* Search */}
            <div className="relative flex-1 max-w-sm">
              <Search
                size={15}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Søg by, postnummer eller navn..."
                className="form-input pl-9 pr-9"
                aria-label="Søg efter lokation"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Ryd søgning"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Type filter tabs */}
            <div
              role="tablist"
              aria-label="Filtrer efter type"
              className="flex gap-1 rounded-xl bg-slate-100 p-1"
            >
              {TABS.map(({ value, label, icon }) => (
                <button
                  key={value}
                  role="tab"
                  aria-selected={activeType === value}
                  onClick={() => setActiveType(value)}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all duration-150',
                    activeType === value
                      ? 'bg-white text-slate-900 shadow-soft-sm'
                      : 'text-slate-500 hover:text-slate-800',
                  )}
                >
                  {icon}
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ── Results count ─────────────────────────────────────────────────── */}
      <div className="container-page pt-6">
        <p className="text-sm text-slate-500" aria-live="polite" aria-atomic="true">
          {filtered.length === 0
            ? 'Ingen lokationer matcher din søgning.'
            : `Viser ${filtered.length} af ${locations.length} lokationer`}
        </p>
      </div>

      {/* ── Location cards grid ───────────────────────────────────────────── */}
      <div className="container-page py-6">
        {filtered.length === 0 ? (
          /* Empty state */
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <span className="text-5xl" aria-hidden="true">🗺️</span>
            <p className="text-lg font-medium text-slate-700">Ingen resultater</p>
            <p className="text-sm text-slate-500">Prøv et andet søgeord eller filter.</p>
            <button
              onClick={() => { setSearch(''); setActiveType('all'); }}
              className="btn-outline btn-sm mt-2"
            >
              Nulstil filtre
            </button>
          </div>
        ) : (
          <ul
            className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
            role="list"
            aria-label="Lokationer"
          >
            {filtered.map((loc) => (
              <li key={loc.id} id={loc.id}>
                <article
                  className="card flex h-full flex-col gap-5 p-5 hover:shadow-soft-md transition-shadow duration-200"
                  aria-label={`${loc.name}, ${typeLabel(loc.type)}`}
                >

                  {/* ── Card header ──────────────────────────────────────── */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="mb-1 flex items-center gap-1.5 text-xs text-slate-500">
                        {typeIcon(loc.type)}
                        <span>{typeLabel(loc.type)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{loc.city}</span>
                      </div>
                      <h2 className="text-base font-semibold text-slate-900 leading-snug">
                        {loc.name}
                      </h2>
                    </div>

                    {/* Wait time badge */}
                    {loc.isOpen && (
                      <span
                        className={cn('badge shrink-0', waitBadgeClass(loc.waitMinutes, loc.isOpen))}
                        aria-label={`Ventetid: ${loc.waitMinutes} minutter`}
                      >
                        <Clock size={10} aria-hidden="true" />
                        {loc.waitMinutes} min
                      </span>
                    )}
                  </div>

                  {/* ── Address & contact ─────────────────────────────────── */}
                  <dl className="flex flex-col gap-1.5 text-sm text-slate-600">
                    <div className="flex items-start gap-2">
                      <dt className="sr-only">Adresse</dt>
                      <MapPin size={14} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                      <dd>
                        <address className="not-italic">{loc.address}</address>
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Telefon</dt>
                      <Phone size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                      <dd>
                        <a
                          href={`tel:${loc.phone.replace(/\s/g, '')}`}
                          className="transition-colors hover:text-nordic-600"
                        >
                          {loc.phone}
                        </a>
                      </dd>
                    </div>
                    <div className="flex items-center gap-2">
                      <dt className="sr-only">Åbningstider</dt>
                      <Clock size={14} className="shrink-0 text-slate-400" aria-hidden="true" />
                      <dd className="flex items-center gap-1.5">
                        <span
                          className={cn(
                            'status-dot',
                            loc.isOpen ? 'status-dot-green' : 'status-dot-slate',
                          )}
                          aria-hidden="true"
                        />
                        <span className={loc.isOpen ? 'text-emerald-700' : 'text-slate-400'}>
                          {loc.isOpen ? 'Åben nu' : 'Lukket'}
                        </span>
                        <span className="text-slate-400">· {loc.hours}</span>
                      </dd>
                    </div>
                  </dl>

                  {/* ── Capacity bar ──────────────────────────────────────── */}
                  {loc.isOpen && (
                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <span className="text-xs text-slate-500">Kapacitet</span>
                        <span className="text-xs font-medium text-slate-700">
                          {capacityLabel(loc.capacity)}
                        </span>
                      </div>
                      <div
                        className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100"
                        role="meter"
                        aria-label={`Kapacitet: ${capacityLabel(loc.capacity)}`}
                        aria-valuenow={loc.capacity === 'low' ? 33 : loc.capacity === 'moderate' ? 66 : 100}
                        aria-valuemin={0}
                        aria-valuemax={100}
                      >
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-500',
                            capacityBarWidth(loc.capacity),
                            capacityBarColor(loc.capacity),
                          )}
                        />
                      </div>
                    </div>
                  )}

                  {/* ── Services chips ────────────────────────────────────── */}
                  <div className="flex flex-wrap gap-1.5" aria-label="Tilgængelige services">
                    {loc.services.map((svc) => (
                      <span key={svc} className="badge-slate text-xs">
                        {svc}
                      </span>
                    ))}
                  </div>

                  {/* ── Action buttons ────────────────────────────────────── */}
                  <div className="mt-auto flex flex-col gap-2">
                    {/* QR check-in — only available for open kiosks & hospitals */}
                    {loc.isOpen && (
                      <button
                        onClick={() => openQR(loc)}
                        className="btn-primary w-full justify-center"
                        aria-label={`Generer QR check-in kode til ${loc.name}`}
                      >
                        <QrCode size={15} aria-hidden="true" />
                        QR Check-in kode
                      </button>
                    )}

                    <div className="flex gap-2">
                      {/* Book visit */}
                      <Link
                        href={`/telehealth?location=${loc.id}`}
                        className={cn(
                          'btn-outline flex-1 justify-center',
                          !loc.isOpen && 'w-full',
                        )}
                        aria-label={`Book besøg hos ${loc.name}`}
                      >
                        <CheckCircle size={14} aria-hidden="true" />
                        Book besøg
                      </Link>

                      {/* Directions */}
                      <a
                        href={`https://maps.google.com/?q=${encodeURIComponent(loc.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost btn-sm aspect-square p-0 flex h-10 w-10 items-center justify-center rounded-lg border border-border shrink-0"
                        aria-label={`Vis vej til ${loc.name} i Google Maps (åbner i ny fane)`}
                      >
                        <Navigation size={14} aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* ── QR Modal ─────────────────────────────────────────────────────── */}
      {qrModal && (
        <QRModal
          locationName={qrModal.loc.name}
          qr={qrModal.token}
          onClose={() => setQrModal(null)}
        />
      )}
    </>
  );
}
