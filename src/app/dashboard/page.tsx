/**
 * src/app/dashboard/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Patient Dashboard — Protected Server Component.
 *
 * Route protection:
 *  getServerSession() runs on the server. If no valid JWT exists the user is
 *  redirected to /login with the current URL as callbackUrl — zero JS flash.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata }    from 'next';
import { redirect }         from 'next/navigation';
import { getServerSession } from 'next-auth';
import Link                 from 'next/link';
import {
  Video,
  MapPin,
  Calendar,
  FlaskConical,
  Pill,
  CheckCircle,
  Clock,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  Shield,
  User,
} from 'lucide-react';
import { format, parseISO, isPast, isToday } from 'date-fns';
import { da }                                 from 'date-fns/locale';

import { authOptions }     from '@/app/api/auth/nextauth/route';
import {
  MOCK_APPOINTMENTS,
  MOCK_RESULTS,
  MOCK_PRESCRIPTIONS,
  MOCK_NOTIFICATIONS,
  type Appointment,
  type TestResult,
  type Prescription,
} from '@/data/dashboard';
import { cn }              from '@/lib/utils';
import {
  NotificationBanners,
  QRCheckInButton,
  RefillRequestButton,
} from '@/components/sections/DashboardClient';

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title:  'Min Portal',
  robots: { index: false, follow: false },
};

/* ─── Helper functions ───────────────────────────────────────────────────── */

function formatDanishDate(isoDate: string, fmt = 'd. MMMM yyyy'): string {
  try {
    return format(parseISO(isoDate), fmt, { locale: da });
  } catch {
    return isoDate;
  }
}

function appointmentStatusBadge(status: Appointment['status']): string {
  return {
    confirmed: 'badge-sage',
    pending:   'badge-amber',
    completed: 'badge-slate',
    cancelled: 'badge-red',
  }[status];
}

function appointmentStatusLabel(status: Appointment['status']): string {
  return {
    confirmed: 'Bekræftet',
    pending:   'Afventer',
    completed: 'Gennemført',
    cancelled: 'Annulleret',
  }[status];
}

function resultStatusBadge(status: TestResult['status']): string {
  return {
    normal:     'badge-sage',
    review:     'badge-amber',
    processing: 'badge-blue',
    critical:   'badge-red',
  }[status];
}

function resultStatusLabel(status: TestResult['status']): string {
  return {
    normal:     'Normal',
    review:     'Gennemgå',
    processing: 'Behandles',
    critical:   'Kritisk',
  }[status];
}

function prescriptionStatusBadge(status: Prescription['status']): string {
  return {
    active:        'badge-sage',
    refill_needed: 'badge-amber',
    expired:       'badge-red',
    on_hold:       'badge-slate',
  }[status];
}

function prescriptionStatusLabel(status: Prescription['status']): string {
  return {
    active:        'Aktiv',
    refill_needed: 'Forny snart',
    expired:       'Udløbet',
    on_hold:       'På hold',
  }[status];
}

/* ─── Sub-components (Server) ────────────────────────────────────────────── */

interface Session {
  user?: { name?: string | null; email?: string | null; };
}

function DashboardHeader({ session }: { session: Session }) {
  const userName = session.user?.name?.split(' ')[0] ?? 'Patient';
  const now      = new Date();
  const hour     = now.getHours();
  const greeting = hour < 12 ? 'Godmorgen' : hour < 18 ? 'Goddag' : 'Godaften';

  const nextAppt = MOCK_APPOINTMENTS.find(
    (a) => !isPast(parseISO(a.date)) && a.status !== 'cancelled',
  );

  return (
    <div className="border-b border-border bg-white">
      <div className="container-page py-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">

          <div>
            <div className="mb-1 flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-nordic-50 ring-2 ring-nordic-200">
                <User size={16} className="text-nordic-700" aria-hidden="true" />
              </span>
              <div>
                <p className="text-xs font-medium text-slate-400">{session.user?.email}</p>
                <div className="flex items-center gap-1.5 text-xs text-sage-600 font-medium">
                  <Shield size={11} aria-hidden="true" />
                  MitID verificeret
                </div>
              </div>
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {greeting}, <span className="text-nordic-700">{userName}</span> 👋
            </h1>
            {nextAppt && (
              <p className="mt-1.5 text-sm text-slate-500">
                Næste aftale:{' '}
                <strong className="text-slate-700">
                  {formatDanishDate(nextAppt.date, 'd. MMM')} · kl. {nextAppt.time}
                </strong>{' '}
                med {nextAppt.doctorName}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <Link href="/telehealth" className="btn-primary btn-sm">
              <Video size={13} aria-hidden="true" />
              Book konsultation
            </Link>
            <Link href="/locations" className="btn-outline btn-sm">
              <MapPin size={13} aria-hidden="true" />
              Find klinik
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function SummaryCards() {
  const upcoming = MOCK_APPOINTMENTS.filter(
    (a) => !isPast(parseISO(a.date)) && a.status !== 'cancelled',
  ).length;
  const pendingRes   = MOCK_RESULTS.filter((r) => r.status === 'processing').length;
  const readyRes     = MOCK_RESULTS.filter((r) => r.status === 'review').length;
  const activeRx     = MOCK_PRESCRIPTIONS.filter((p) => p.status === 'active').length;
  const refillNeeded = MOCK_PRESCRIPTIONS.filter((p) => p.status === 'refill_needed').length;

  const CARDS = [
    {
      icon:   <Calendar size={18} aria-hidden="true" />,
      value:  upcoming,
      label:  'Kommende aftaler',
      sub:    upcoming === 0 ? 'Ingen planlagte' : `${upcoming} planlagt`,
      accent: 'bg-nordic-50 text-nordic-700',
      href:   '#appointments',
      alert:  false,
    },
    {
      icon:   <FlaskConical size={18} aria-hidden="true" />,
      value:  MOCK_RESULTS.length,
      label:  'Testresultater',
      sub:    readyRes > 0 ? `${readyRes} kræver gennemgang` : `${pendingRes} behandles`,
      accent: readyRes > 0 ? 'bg-amber-50 text-amber-700' : 'bg-nordic-50 text-nordic-700',
      href:   '#results',
      alert:  readyRes > 0,
    },
    {
      icon:   <Pill size={18} aria-hidden="true" />,
      value:  MOCK_PRESCRIPTIONS.length,
      label:  'Recepter',
      sub:    refillNeeded > 0 ? `${refillNeeded} skal fornyes` : `${activeRx} aktive`,
      accent: refillNeeded > 0 ? 'bg-amber-50 text-amber-700' : 'bg-sage-50 text-sage-700',
      href:   '#prescriptions',
      alert:  refillNeeded > 0,
    },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-3" aria-label="Overblik" role="region">
      {CARDS.map(({ icon, value, label, sub, accent, href, alert }) => (
        <a
          key={label}
          href={href}
          className="card flex flex-col gap-3 p-5 hover:shadow-soft-md transition-shadow duration-200 group"
          aria-label={`${label}: ${value}${alert ? ' — kræver opmærksomhed' : ''}`}
        >
          <div className="flex items-center justify-between">
            <span className={cn('flex h-10 w-10 items-center justify-center rounded-xl', accent)}>
              {icon}
            </span>
            {alert && (
              <AlertTriangle size={16} className="text-amber-500" aria-label="Kræver opmærksomhed" />
            )}
          </div>
          <div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-sm font-medium text-slate-700">{label}</p>
            <p className="mt-0.5 text-xs text-slate-400">{sub}</p>
          </div>
          <span className="flex items-center gap-1 text-xs font-medium text-nordic-600 opacity-0 group-hover:opacity-100 transition-opacity">
            Se detaljer <ArrowRight size={11} aria-hidden="true" />
          </span>
        </a>
      ))}
    </div>
  );
}

function AppointmentsSection() {
  const upcoming = MOCK_APPOINTMENTS.filter(
    (a) => !isPast(parseISO(a.date)) && a.status !== 'cancelled',
  );
  const past = MOCK_APPOINTMENTS.filter(
    (a) => isPast(parseISO(a.date)) || a.status === 'completed',
  );

  function AppointmentRow({ appt }: { appt: Appointment }) {
    const dateObj   = parseISO(appt.date);
    const todayAppt = isToday(dateObj);
    const dayNum    = format(dateObj, 'd',   { locale: da });
    const month     = format(dateObj, 'MMM', { locale: da });
    const isVideo   = appt.mode === 'video';

    return (
      <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center border-b border-border last:border-b-0">
        <div
          className={cn(
            'flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-center',
            todayAppt ? 'bg-nordic-700 text-white' : 'bg-slate-100 text-slate-700',
          )}
          aria-label={`Dato: ${formatDanishDate(appt.date)}`}
        >
          <span className="text-xl font-bold leading-none">{dayNum}</span>
          <span className={cn('text-xs font-medium uppercase', todayAppt ? 'text-white/70' : 'text-slate-400')}>
            {month}
          </span>
          {todayAppt && (
            <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-wide text-white/80">
              I dag
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-slate-900">{appt.doctorName}</p>
            <span className="badge-slate text-xs">{appt.specialty}</span>
            <span className={cn('badge', appointmentStatusBadge(appt.status))}>
              {appointmentStatusLabel(appt.status)}
            </span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
            <span className="flex items-center gap-1">
              <Clock size={11} aria-hidden="true" /> {appt.time}
            </span>
            <span className="flex items-center gap-1">
              {isVideo ? <Video size={11} aria-hidden="true" /> : <MapPin size={11} aria-hidden="true" />}
              {appt.location}
            </span>
          </div>
          {appt.notes && (
            <p className="mt-1.5 text-xs italic text-slate-400">📋 {appt.notes}</p>
          )}
        </div>

        <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col sm:items-end">
          {isVideo && appt.status === 'confirmed' && (
            <Link
              href="/telehealth"
              className="btn-primary btn-sm gap-1.5"
              aria-label={`Åbn videomøde med ${appt.doctorName}`}
            >
              <Video size={12} aria-hidden="true" />
              Åbn videomøde
            </Link>
          )}
          {!isVideo && appt.status === 'confirmed' && (
            <QRCheckInButton appointmentId={appt.id} locationName={appt.location} />
          )}
          {appt.status === 'pending' && (
            <span className="badge-amber text-xs flex items-center gap-1">
              <Clock size={10} aria-hidden="true" /> Afventer bekræftelse
            </span>
          )}
        </div>
      </li>
    );
  }

  return (
    <section id="appointments" aria-labelledby="appointments-heading" className="scroll-mt-20">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="appointments-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Calendar size={16} className="text-nordic-600" aria-hidden="true" />
            Kommende aftaler
          </h2>
          <Link href="/telehealth" className="btn-outline btn-sm">+ Book ny</Link>
        </div>

        {upcoming.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-5 py-10 text-center">
            <Calendar size={32} className="text-slate-200" aria-hidden="true" />
            <p className="text-sm text-slate-500">Ingen kommende aftaler.</p>
            <Link href="/telehealth" className="btn-primary btn-sm">Book videokonsultation</Link>
          </div>
        ) : (
          <ul className="px-5" aria-label="Kommende aftaler">
            {upcoming.map((a) => <AppointmentRow key={a.id} appt={a} />)}
          </ul>
        )}

        {past.length > 0 && (
          <details className="border-t border-border">
            <summary className="cursor-pointer px-5 py-3 text-xs font-medium text-slate-400 hover:text-slate-700 transition-colors select-none">
              Vis {past.length} tidligere aftaler
            </summary>
            <ul className="px-5" aria-label="Tidligere aftaler">
              {past.map((a) => <AppointmentRow key={a.id} appt={a} />)}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}

function ResultsSection() {
  const priority = [...MOCK_RESULTS].sort((a, b) => {
    const order = { critical: 0, review: 1, processing: 2, normal: 3 };
    return order[a.status] - order[b.status];
  });

  return (
    <section id="results" aria-labelledby="results-heading" className="scroll-mt-20">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="results-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <FlaskConical size={16} className="text-nordic-600" aria-hidden="true" />
            Testresultater
          </h2>
          <span className="badge-slate text-xs">{MOCK_RESULTS.length} resultater</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm" aria-label="Testresultater oversigt">
            <caption className="sr-only">Dine seneste laboratorieresultater</caption>
            <thead>
              <tr className="border-b border-border bg-slate-50 text-xs text-slate-500">
                <th scope="col" className="px-5 py-3 text-left font-medium">Test</th>
                <th scope="col" className="px-4 py-3 text-left font-medium">Dato</th>
                <th scope="col" className="px-4 py-3 text-left font-medium">Resultat</th>
                <th scope="col" className="px-4 py-3 text-left font-medium">Kategori</th>
                <th scope="col" className="px-4 py-3 text-left font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {priority.map((res) => (
                <tr
                  key={res.id}
                  className={cn(
                    'transition-colors hover:bg-slate-50',
                    res.status === 'review' && 'bg-amber-50/40',
                    res.status === 'critical' && 'bg-red-50/40',
                  )}
                >
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-slate-900">{res.name}</p>
                    {res.notes && (
                      <p className="mt-0.5 text-xs text-slate-400 max-w-xs truncate">{res.notes}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                    {formatDanishDate(res.date, 'd. MMM yyyy')}
                  </td>
                  <td className="px-4 py-3.5">
                    {res.value ? (
                      <div>
                        <span className="font-mono text-sm text-slate-900">{res.value}</span>
                        {res.reference && <p className="text-xs text-slate-400">ref: {res.reference}</p>}
                      </div>
                    ) : (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="badge-slate text-xs">{res.category}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={cn('badge', resultStatusBadge(res.status))}>
                      {res.status === 'review'     && <AlertTriangle size={10} aria-hidden="true" />}
                      {res.status === 'processing' && <RefreshCw     size={10} className="animate-spin" aria-hidden="true" />}
                      {res.status === 'normal'     && <CheckCircle   size={10} aria-hidden="true" />}
                      {resultStatusLabel(res.status)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function PrescriptionsSection() {
  return (
    <section id="prescriptions" aria-labelledby="prescriptions-heading" className="scroll-mt-20">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 id="prescriptions-heading" className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Pill size={16} className="text-nordic-600" aria-hidden="true" />
            Aktive recepter
          </h2>
          <span className="badge-slate text-xs">{MOCK_PRESCRIPTIONS.length} recepter</span>
        </div>

        <ul className="divide-y divide-border" aria-label="Dine recepter">
          {MOCK_PRESCRIPTIONS.map((rx) => (
            <li
              key={rx.id}
              className={cn(
                'flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start',
                rx.status === 'refill_needed' && 'bg-amber-50/30',
              )}
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="text-sm font-semibold text-slate-900">
                    {rx.medication}{' '}
                    <span className="font-mono text-xs font-normal text-slate-500">{rx.dosage}</span>
                  </p>
                  <span className={cn('badge', prescriptionStatusBadge(rx.status))}>
                    {prescriptionStatusLabel(rx.status)}
                  </span>
                </div>

                <dl className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                  <div className="flex gap-1">
                    <dt>Dosering:</dt>
                    <dd className="text-slate-700">{rx.frequency}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Ordineret af:</dt>
                    <dd className="text-slate-700">{rx.prescribedBy}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Udløber:</dt>
                    <dd className={cn('font-medium', rx.status === 'refill_needed' ? 'text-amber-700' : 'text-slate-700')}>
                      {formatDanishDate(rx.expiryDate)}
                    </dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Genopfyldninger:</dt>
                    <dd className="text-slate-700">{rx.refills} tilbage</dd>
                  </div>
                </dl>

                {rx.notes && (
                  <p className="mt-1.5 text-xs italic text-slate-400">ℹ️ {rx.notes}</p>
                )}
              </div>

              <div className="shrink-0 self-start sm:self-center">
                {rx.status === 'refill_needed' || rx.refills === 0 ? (
                  <RefillRequestButton prescriptionId={rx.id} medicationName={rx.medication} />
                ) : (
                  <span className="flex items-center gap-1 text-xs text-sage-600 font-medium">
                    <CheckCircle size={13} aria-hidden="true" />
                    {rx.refills} genopfyldninger
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login?callbackUrl=/dashboard');
  }

  return (
    <>
      <DashboardHeader session={session} />

      <div className="container-page pt-6">
        <NotificationBanners notifications={MOCK_NOTIFICATIONS} />
      </div>

      <div className="container-page pb-16">
        <div className="grid gap-6 lg:grid-cols-3">

          <div className="flex flex-col gap-6 lg:col-span-2">
            <SummaryCards />
            <AppointmentsSection />
            <ResultsSection />
          </div>

          <div className="flex flex-col gap-5">
            <PrescriptionsSection />

            <nav aria-label="Hurtige handlinger" className="card p-5">
              <h2 className="mb-4 text-sm font-semibold text-slate-700">Hurtige handlinger</h2>
              <ul className="flex flex-col gap-2" role="list">
                {[
                  { href: '/telehealth', icon: Video,  label: 'Book videokonsultation' },
                  { href: '/locations',  icon: MapPin, label: 'Find klinik / kiosk'    },
                ].map(({ href, icon: Icon, label }) => (
                  <li key={href}>
                    <Link
                      href={href}
                      className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm text-slate-700 transition-colors hover:bg-slate-50 group"
                    >
                      <Icon size={15} className="text-nordic-600 shrink-0" aria-hidden="true" />
                      {label}
                      <ArrowRight
                        size={13}
                        className="ml-auto text-slate-300 group-hover:text-nordic-500 transition-colors"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="card overflow-hidden">
              <div className="bg-red-50 p-4 border-b border-red-100">
                <h2 className="text-sm font-semibold text-red-800">Akut hjælp</h2>
              </div>
              <div className="p-4 flex flex-col gap-2">
                <a
                  href="tel:1813"
                  className="flex items-center gap-2.5 rounded-lg bg-red-50 px-3 py-2.5 text-sm font-semibold text-red-700 ring-1 ring-red-200 hover:bg-red-100 transition-colors"
                  aria-label="Ring til den medicinske akutlinje: 1813"
                >
                  <span className="text-base" aria-hidden="true">📞</span>
                  1813 — Medicinsk akut
                </a>
                <a
                  href="tel:112"
                  className="flex items-center gap-2.5 rounded-lg bg-red-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-red-800 transition-colors"
                  aria-label="Ring 112 ved livsfare"
                >
                  <span className="text-base" aria-hidden="true">🚑</span>
                  112 — Livsfare
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
