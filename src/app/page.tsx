/**
 * src/app/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Homepage — Server Component (no "use client" directive).
 *
 * Section order:
 *  1. <HeroSection>           — full-viewport Nordic hero with CTAs
 *  2. <LiveStatsBar>          — animated live capacity indicators
 *  3. <ServicesSection>       — four primary service cards
 *  4. <TelehealthBanner>      — telehealth CTA with doctor roster
 *  5. <LocationsPreview>      — kiosk/clinic highlights with wait times
 *
 * Data:
 *  All doctor and location data comes from the mock data layer (@/data/*).
 *  Swap those imports for real API / DB calls without touching this file.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  Video,
  MapPin,
  LayoutDashboard,
  Phone,
  ArrowRight,
  CheckCircle,
  Clock,
  Users,
  Star,
  Shield,
  Zap,
  HeartPulse,
  Stethoscope,
  Brain,
  Baby,
} from 'lucide-react';

import { MOCK_DOCTORS }   from '@/data/doctors';
import { MOCK_LOCATIONS } from '@/data/locations';
import { cn }             from '@/lib/utils';

/* ─── Page-level metadata ────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title: 'Danmarks moderne sundhedsplatform',
  description:
    'Book en videokonsultation hjemmefra, eller find en klinik og kiosk nær ' +
    'dig. Sikker, GDPR-kompatibel sundhedspleje for alle danskere.',
};

/* ─── Types ──────────────────────────────────────────────────────────────── */

interface StatItem {
  value:  string;
  label:  string;
  trend?: string;
}

interface ServiceCard {
  icon:        React.ReactNode;
  titleKey:    string;
  descKey:     string;
  href:        string;
  accentClass: string;   // Tailwind bg class for icon bubble
  cta:         string;
}

/* ─── Static data ────────────────────────────────────────────────────────── */

const STAT_ITEMS: StatItem[] = [
  { value: '142k+', label: 'Patienter betjent',      trend: '↑ 12% dette år' },
  { value: '47',    label: 'Tilgængelige læger',      trend: 'Online nu'       },
  { value: '< 12', label: 'Min. gns. ventetid',      trend: '↓ 3 min i dag'  },
  { value: '98.4%', label: 'Patienttilfredshed',      trend: 'Baseret på 2.4k' },
];

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION 1 — Hero
───────────────────────────────────────────────────────────────────────────── */

function HeroSection({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate overflow-hidden bg-hero-gradient"
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -right-32 -top-32 h-[600px] w-[600px] rounded-full bg-nordic-600/20 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 h-[400px] w-[400px] rounded-full bg-sage-700/15 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.04] bg-[radial-gradient(circle,_white_1px,_transparent_1px)] [background-size:24px_24px]" />
      </div>

      <div className="container-page relative py-24 sm:py-32 lg:py-40">
        <div className="grid items-center gap-12 lg:grid-cols-2">

          {/* ── Left column — text & CTAs ──────────────────────────────── */}
          <div className="animate-slide-up">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white/80 backdrop-blur-sm">
              <span className="status-dot-green" aria-label="Alle systemer operationelle" />
              {t('hero.badge')}
            </div>

            <h1
              id="hero-heading"
              className="text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
            >
              {t('hero.heading').split(' på ')[0]}{' '}
              <span className="text-nordic-300">
                på {t('hero.heading').split(' på ')[1]}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              {t('hero.subheading')}
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/telehealth" className="btn-primary btn-lg gap-2.5" aria-label={t('hero.cta_primary')}>
                <Video size={18} aria-hidden="true" />
                {t('hero.cta_primary')}
              </Link>
              <Link
                href="/locations"
                className="btn btn-lg border border-white/25 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                aria-label={t('hero.cta_secondary')}
              >
                <MapPin size={18} aria-hidden="true" />
                {t('hero.cta_secondary')}
              </Link>
            </div>

            <ul
              className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-400"
              aria-label="Tillidsmarkører"
              role="list"
            >
              {[
                { icon: Shield,       label: 'GDPR-sikret' },
                { icon: CheckCircle,  label: 'ISO 27001' },
                { icon: Zap,          label: 'Svar inden for 10 min' },
              ].map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5">
                  <Icon size={14} className="text-sage-400" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>
          </div>

          {/* ── Right column — live stats card ─────────────────────────── */}
          <div
            aria-label="Live kapacitetsoverblik"
            className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md lg:p-8"
          >
            <p className="mb-5 text-xs font-semibold uppercase tracking-widest text-white/50">
              Live overblik
            </p>

            <dl className="grid grid-cols-2 gap-4">
              {STAT_ITEMS.map(({ value, label, trend }) => (
                <div key={label} className="rounded-xl bg-white/5 px-4 py-3.5">
                  <dd className="text-3xl font-bold text-white leading-none">{value}</dd>
                  <dt className="mt-1.5 text-xs text-white/50">{label}</dt>
                  {trend && <p className="mt-1 text-xs font-medium text-emerald-400">{trend}</p>}
                </div>
              ))}
            </dl>

            <div className="mt-5 rounded-xl bg-white/5 px-4 py-3">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-white/40">
                Kapacitetsstatus
              </p>
              <ul className="space-y-2" role="list">
                {[
                  { city: 'København Øst', status: 'green', wait: '12 min' },
                  { city: 'Aarhus C',       status: 'amber', wait: '28 min' },
                  { city: 'Odense',         status: 'green', wait: '5 min'  },
                ].map(({ city, status, wait }) => (
                  <li key={city} className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-2 text-sm text-white/70">
                      <span
                        className={`status-dot status-dot-${status}`}
                        aria-label={status === 'green' ? 'Lav kapacitet' : 'Moderat kapacitet'}
                      />
                      {city}
                    </span>
                    <span className="text-xs text-white/40">{wait}</span>
                  </li>
                ))}
              </ul>
              <Link
                href="/locations"
                className="mt-3 flex items-center gap-1 text-xs font-medium text-nordic-300 hover:text-nordic-200 transition-colors"
              >
                Se alle lokationer
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION 2 — Live Stats Bar
───────────────────────────────────────────────────────────────────────────── */

function LiveStatsBar() {
  return (
    <div role="complementary" aria-label="Nøgletal" className="border-y border-border bg-white">
      <div className="container-page">
        <dl className="grid grid-cols-2 divide-x divide-border sm:grid-cols-4">
          {[
            { icon: Users,      value: '142.000+', label: 'Patienter betjent'      },
            { icon: Star,       value: '4.9 / 5',  label: 'Gennemsnitlig rating'   },
            { icon: Clock,      value: '< 12 min', label: 'Gennemsnitlig ventetid' },
            { icon: HeartPulse, value: '47',        label: 'Aktive læger nu'       },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-1 px-4 py-6 text-center sm:px-6">
              <Icon size={18} className="text-nordic-600 mb-1" aria-hidden="true" />
              <dd className="text-xl font-bold text-slate-900">{value}</dd>
              <dt className="text-xs text-slate-500">{label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION 3 — Services
───────────────────────────────────────────────────────────────────────────── */

function ServicesSection({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  const SERVICES: ServiceCard[] = [
    {
      icon:        <Video size={22} aria-hidden="true" />,
      titleKey:    'services.telehealth_title',
      descKey:     'services.telehealth_desc',
      href:        '/telehealth',
      accentClass: 'bg-nordic-50 text-nordic-700',
      cta:         'Book videokonsultation',
    },
    {
      icon:        <MapPin size={22} aria-hidden="true" />,
      titleKey:    'services.locations_title',
      descKey:     'services.locations_desc',
      href:        '/locations',
      accentClass: 'bg-sage-50 text-sage-700',
      cta:         'Find klinik',
    },
    {
      icon:        <LayoutDashboard size={22} aria-hidden="true" />,
      titleKey:    'services.portal_title',
      descKey:     'services.portal_desc',
      href:        '/dashboard',
      accentClass: 'bg-slate-100 text-slate-700',
      cta:         'Åbn portalen',
    },
    {
      icon:        <Phone size={22} aria-hidden="true" />,
      titleKey:    'services.emergency_title',
      descKey:     'services.emergency_desc',
      href:        'tel:1813',
      accentClass: 'bg-red-50 text-red-700',
      cta:         'Ring 1813',
    },
  ];

  return (
    <section aria-labelledby="services-heading" className="section bg-slate-50 bg-grid-subtle">
      <div className="container-page">
        <div className="mb-12 max-w-2xl">
          <p className="section-label">{t('services.title')}</p>
          <h2 id="services-heading" className="section-title">
            {t('services.title')}
          </h2>
          <p className="section-subtitle">{t('services.subtitle')}</p>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" role="list">
          {SERVICES.map(({ icon, titleKey, descKey, href, accentClass, cta }) => {
            const isExternal = href.startsWith('tel:');
            const Tag        = isExternal ? 'a' : Link;
            const tagProps   = isExternal
              ? { href, 'aria-label': `Ring til akutlinjen: ${cta}` }
              : { href };

            return (
              <li key={href}>
                <Tag
                  {...(tagProps as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
                  className={cn(
                    'card-hover group flex h-full flex-col gap-4 p-6',
                    href.startsWith('tel:') && 'hover:ring-1 hover:ring-red-200',
                  )}
                >
                  <span
                    className={cn(
                      'flex h-11 w-11 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-110',
                      accentClass,
                    )}
                    aria-hidden="true"
                  >
                    {icon}
                  </span>

                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-slate-900">
                      {t(titleKey as Parameters<typeof t>[0])}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      {t(descKey as Parameters<typeof t>[0])}
                    </p>
                  </div>

                  <span className="flex items-center gap-1.5 text-sm font-medium text-nordic-600 transition-gap duration-150 group-hover:gap-2.5">
                    {cta}
                    <ArrowRight
                      size={14}
                      aria-hidden="true"
                      className="transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </span>
                </Tag>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION 4 — Telehealth Banner
───────────────────────────────────────────────────────────────────────────── */

function TelehealthBanner({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  const doctors = MOCK_DOCTORS.slice(0, 3);

  const STEPS = [
    { num: '1', label: 'Log ind med MitID' },
    { num: '2', label: 'Vælg specialist'    },
    { num: '3', label: 'Start videomøde'    },
  ];

  const specialtyIcon = (specialty: string) => {
    const map: Record<string, React.ReactNode> = {
      cardiology:  <HeartPulse size={16} aria-hidden="true" />,
      neurology:   <Brain size={16} aria-hidden="true" />,
      pediatrics:  <Baby size={16} aria-hidden="true" />,
    };
    return map[specialty] ?? <Stethoscope size={16} aria-hidden="true" />;
  };

  return (
    <section aria-labelledby="telehealth-banner-heading" className="section bg-white">
      <div className="container-page">
        <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-nordic-800 to-nordic-950 shadow-soft-xl">
          <div className="grid gap-0 lg:grid-cols-2">

            {/* ── Left — copy & steps ─────────────────────────────────── */}
            <div className="p-8 sm:p-12">
              <p className="section-label text-nordic-300">{t('telehealth.title')}</p>
              <h2
                id="telehealth-banner-heading"
                className="mt-2 text-3xl font-bold leading-tight text-white sm:text-4xl"
              >
                Konsulter din læge —{' '}
                <span className="italic text-nordic-300">direkte fra hjemmet</span>
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-300">
                Spar transporttid og ventetid. Vores sikre videoplatform
                forbinder dig med speciallæger inden for minutter.
              </p>

              <ol className="mt-7 flex flex-wrap gap-3" aria-label="Sådan fungerer det">
                {STEPS.map(({ num, label }) => (
                  <li
                    key={num}
                    className="flex items-center gap-2.5 rounded-lg bg-white/10 px-3.5 py-2 text-sm text-white/85 backdrop-blur-sm"
                  >
                    <span
                      className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-bold"
                      aria-hidden="true"
                    >
                      {num}
                    </span>
                    {label}
                  </li>
                ))}
              </ol>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/telehealth"
                  className="btn btn-lg border border-white/25 bg-white/15 text-white hover:bg-white/25 backdrop-blur-sm"
                >
                  <Video size={18} aria-hidden="true" />
                  {t('telehealth.book_now')} — Fra 15 min.
                </Link>
                <Link href="/telehealth" className="btn btn-lg text-white/70 hover:text-white transition-colors">
                  {t('telehealth.queue_now')}
                  <ArrowRight size={16} aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* ── Right — live doctor roster ──────────────────────────── */}
            <div
              aria-label="Tilgængelige læger nu"
              className="flex flex-col justify-center gap-4 border-t border-white/10 bg-white/[0.03] p-8 sm:p-12 lg:border-l lg:border-t-0"
            >
              <p className="text-xs font-semibold uppercase tracking-widest text-white/40">
                Tilgængelige nu
              </p>

              <ul className="flex flex-col gap-3" role="list">
                {doctors.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center gap-4 rounded-xl bg-white/5 p-3.5 ring-1 ring-white/10 transition-colors hover:bg-white/10"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-lg"
                      aria-hidden="true"
                    >
                      {doc.gender === 'female' ? '👩‍⚕️' : '👨‍⚕️'}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{doc.name}</p>
                      <p className="flex items-center gap-1 text-xs text-white/55">
                        {specialtyIcon(doc.specialty)}
                        {doc.specialtyLabel} · {doc.yearsExperience} år
                      </p>
                    </div>

                    <div className="shrink-0 text-center">
                      <span
                        className={cn(
                          'status-dot mb-1 block mx-auto',
                          doc.available ? 'status-dot-green' : 'status-dot-amber',
                        )}
                        aria-label={doc.available ? 'Tilgængelig nu' : `Ventetid: ${doc.waitMinutes} min`}
                      />
                      <p className="text-xs text-white/40">
                        {doc.available ? 'Nu' : `${doc.waitMinutes} min`}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              <Link
                href="/telehealth"
                className="mt-1 flex items-center gap-1.5 self-start text-sm font-medium text-nordic-300 hover:text-nordic-200 transition-colors"
              >
                Se alle tilgængelige læger
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   SECTION 5 — Locations Preview
───────────────────────────────────────────────────────────────────────────── */

function LocationsPreview({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  const locations = MOCK_LOCATIONS.slice(0, 4);

  const waitColor = (wait: number) => {
    if (wait <= 10) return 'badge-sage';
    if (wait <= 25) return 'badge-amber';
    return 'badge-red';
  };

  return (
    <section aria-labelledby="locations-preview-heading" className="section bg-slate-50 bg-grid-subtle">
      <div className="container-page">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="section-label">{t('locations.title')}</p>
            <h2 id="locations-preview-heading" className="section-title">
              {t('locations.title')}
            </h2>
            <p className="section-subtitle">{t('locations.subtitle')}</p>
          </div>
          <Link href="/locations" className="btn-outline shrink-0 self-start sm:self-auto">
            Se alle lokationer
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" role="list">
          {locations.map((loc) => (
            <li key={loc.id}>
              <article
                className="card-hover flex h-full flex-col gap-4 p-5"
                aria-label={`${loc.name} — ventetid ${loc.waitMinutes} minutter`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-slate-900">{loc.name}</h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {loc.type === 'hospital' ? '🏥 Hospital'
                       : loc.type === 'clinic'  ? '🏢 Klinik'
                       :                          '🤖 Kiosk'}
                    </p>
                  </div>

                  <span className={cn('badge shrink-0', waitColor(loc.waitMinutes))}>
                    <Clock size={10} aria-hidden="true" />
                    {loc.waitMinutes} min
                  </span>
                </div>

                <address className="not-italic text-xs leading-relaxed text-slate-500">
                  <span className="flex items-start gap-1.5">
                    <MapPin size={12} className="mt-0.5 shrink-0 text-slate-400" aria-hidden="true" />
                    {loc.address}
                  </span>
                </address>

                <div className="flex items-center gap-2">
                  <span
                    className={cn('status-dot', loc.isOpen ? 'status-dot-green' : 'status-dot-slate')}
                    aria-hidden="true"
                  />
                  <span className="text-xs text-slate-500">
                    {loc.isOpen ? `${t('locations.open_now')} · ${loc.hours}` : t('locations.closed')}
                  </span>
                </div>

                <div className="mt-auto flex gap-2">
                  <Link
                    href={`/locations#${loc.id}`}
                    className="btn-primary btn-sm flex-1 justify-center"
                    aria-label={`Book besøg hos ${loc.name}`}
                  >
                    {t('locations.book_visit')}
                  </Link>
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(loc.address)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-outline btn-sm"
                    aria-label={`Vis vej til ${loc.name} i Google Maps (åbner i ny fane)`}
                  >
                    <MapPin size={13} aria-hidden="true" />
                    <span className="sr-only">Vis vej</span>
                  </a>
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────────────
   PAGE — Default export (Server Component)
───────────────────────────────────────────────────────────────────────────── */

export default async function HomePage() {
  const t = await getTranslations();

  return (
    <>
      <HeroSection t={t} />
      <LiveStatsBar />
      <ServicesSection t={t} />
      <TelehealthBanner t={t} />
      <LocationsPreview t={t} />
    </>
  );
}
