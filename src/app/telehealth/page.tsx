/**
 * src/app/telehealth/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Telehealth / Online Consultation — Server Component page.
 *
 * Sections:
 *  1. <PageHeader>         — title, subtitle, trust signals
 *  2. <HowItWorks>         — three-step explainer (server-rendered)
 *  3. <TelehealthClient>   — specialty filter + doctor grid + booking modal
 *  4. <TrustFooter>        — compliance & security notes
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata } from 'next';
import Link from 'next/link';
import { getTranslations } from 'next-intl/server';
import {
  Video,
  ShieldCheck,
  Clock,
  Zap,
  Star,
  ArrowRight,
  Smartphone,
  UserCheck,
  CalendarCheck,
  Lock,
} from 'lucide-react';

import { MOCK_DOCTORS }  from '@/data/doctors';
import TelehealthClient  from '@/components/sections/TelehealthClient';

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title:       'Online Videokonsultation',
  description:
    'Book en videokonsultation med en autoriseret dansk læge inden for minutter. ' +
    'Sikker, krypteret og GDPR-kompatibel.',
};

/* ─── Sub-components (Server) ────────────────────────────────────────────── */

function PageHeader({ t }: { t: Awaited<ReturnType<typeof getTranslations>> }) {
  const TRUST_SIGNALS = [
    { icon: ShieldCheck, label: 'Ende-til-ende krypteret' },
    { icon: Clock,       label: 'Svar inden 10 min'      },
    { icon: Zap,         label: 'Ingen software nødvendig' },
    { icon: Star,        label: '4.9 / 5 patientrating'  },
  ];

  return (
    <div className="border-b border-border bg-white">
      <div className="container-page py-10 md:py-14">

        <nav aria-label="Brødkrumme" className="mb-5">
          <ol className="flex items-center gap-1.5 text-xs text-slate-400" role="list">
            <li><Link href="/" className="hover:text-slate-700 transition-colors">Hjem</Link></li>
            <li aria-hidden="true"><ArrowRight size={10} /></li>
            <li aria-current="page" className="text-slate-700 font-medium">Videokonsultation</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className="section-label">{t('telehealth.title')}</p>
            <h1 className="section-title">{t('telehealth.title')}</h1>
            <p className="section-subtitle">{t('telehealth.subtitle')}</p>

            <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2" aria-label="Sikkerhed og kvalitet" role="list">
              {TRUST_SIGNALS.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Icon size={14} className="text-sage-500 shrink-0" aria-hidden="true" />
                  {label}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-3 rounded-xl bg-nordic-50 p-4 ring-1 ring-nordic-100">
              <Lock size={15} className="mt-0.5 shrink-0 text-nordic-600" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-nordic-900">Log ind for at booke</p>
                <p className="mt-0.5 text-xs text-nordic-600">
                  Booking kræver MitID-verifikation for at beskytte din sundhedsdata.{' '}
                  <Link
                    href="/login?callbackUrl=/telehealth"
                    className="font-semibold underline underline-offset-2 hover:text-nordic-800"
                  >
                    Log ind her
                  </Link>
                </p>
              </div>
            </div>
          </div>

          <div
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-nordic-800 to-nordic-950 p-6"
            aria-label="Videokonsultation illustration"
          >
            <div aria-hidden="true">
              <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-nordic-600/20 blur-2xl" />
              <div className="absolute -bottom-8 left-8  h-32 w-32 rounded-full bg-sage-700/15 blur-2xl" />
            </div>

            <div className="relative flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-white/40">
                <span className="status-dot-green" aria-hidden="true" />
                Live nu
              </div>

              {MOCK_DOCTORS.slice(0, 3).map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center gap-3 rounded-xl bg-white/5 p-3 ring-1 ring-white/10"
                  aria-label={`${doc.name}, ${doc.specialtyLabel}`}
                >
                  <span className="text-xl" aria-hidden="true">
                    {doc.gender === 'female' ? '👩‍⚕️' : '👨‍⚕️'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{doc.name}</p>
                    <p className="text-xs text-white/50">{doc.specialtyLabel} · {doc.yearsExperience} år</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={doc.available ? 'status-dot-green' : 'status-dot-amber'}
                      aria-label={doc.available ? 'Tilgængelig nu' : `${doc.waitMinutes} min`}
                    />
                    <p className="mt-0.5 text-xs text-white/40">
                      {doc.available ? 'Nu' : `${doc.waitMinutes}m`}
                    </p>
                  </div>
                </div>
              ))}

              <Link
                href="#doctors"
                className="mt-1 flex items-center justify-center gap-1.5 text-xs font-medium text-nordic-300 hover:text-nordic-200 transition-colors"
                aria-label="Se alle tilgængelige læger"
              >
                Se alle {MOCK_DOCTORS.length} læger
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function HowItWorks() {
  const STEPS = [
    {
      icon:  <Smartphone size={22} aria-hidden="true" />,
      title: 'Log ind med MitID',
      desc:  'Sikker identifikation via Danmarks nationale digitale ID. Kræver ingen app.',
      color: 'bg-nordic-50 text-nordic-700',
    },
    {
      icon:  <UserCheck size={22} aria-hidden="true" />,
      title: 'Vælg specialist',
      desc:  'Browse vores læger, filtrer på speciale, og vælg den der passer bedst til dig.',
      color: 'bg-sage-50 text-sage-700',
    },
    {
      icon:  <Video size={22} aria-hidden="true" />,
      title: 'Start videomøde',
      desc:  'Klik på mødelinket — ingen software nødvendig. Ende-til-ende krypteret.',
      color: 'bg-nordic-50 text-nordic-700',
    },
    {
      icon:  <CalendarCheck size={22} aria-hidden="true" />,
      title: 'Modtag opfølgning',
      desc:  'Recepter, attester og journalnoter sendes direkte til din patientportal.',
      color: 'bg-sage-50 text-sage-700',
    },
  ];

  return (
    <section aria-labelledby="how-it-works-heading" className="border-b border-border bg-slate-50 bg-grid-subtle">
      <div className="container-page py-10">
        <h2 id="how-it-works-heading" className="mb-7 text-center text-xl font-bold text-slate-900">
          Sådan fungerer det
        </h2>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Fire trin til videokonsultation" role="list">
          {STEPS.map((step, index) => (
            <li key={step.title} className="card flex flex-col gap-3 p-5">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-slate-900 bg-white ring-1 ring-border"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${step.color}`}
                  aria-hidden="true"
                >
                  {step.icon}
                </span>
              </div>
              <h3 className="text-sm font-semibold text-slate-900">{step.title}</h3>
              <p className="text-xs leading-relaxed text-slate-500">{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function TrustFooter() {
  return (
    <section aria-labelledby="trust-footer-heading" className="border-t border-border bg-slate-50">
      <div className="container-page py-10">
        <h2 id="trust-footer-heading" className="sr-only">Sikkerhed og compliance</h2>

        <div className="grid gap-5 sm:grid-cols-3">
          {[
            {
              icon:  <ShieldCheck size={20} aria-hidden="true" />,
              title: 'GDPR art. 9',
              desc:  'Al behandling af sundhedsdata sker i overensstemmelse med GDPR og den danske Sundhedslov.',
              color: 'text-nordic-600',
              bg:    'bg-nordic-50',
            },
            {
              icon:  <Lock size={20} aria-hidden="true" />,
              title: 'ISO 27001 certificeret',
              desc:  'Vores platform er certificeret til internationale standarder for informationssikkerhed.',
              color: 'text-sage-600',
              bg:    'bg-sage-50',
            },
            {
              icon:  <Video size={20} aria-hidden="true" />,
              title: 'E2E krypteret video',
              desc:  'Videoopkald anvender ende-til-ende kryptering. Ingen tredjepart har adgang til din konsultation.',
              color: 'text-nordic-600',
              bg:    'bg-nordic-50',
            },
          ].map(({ icon, title, desc, color, bg }) => (
            <div key={title} className="card flex flex-col gap-3 p-5">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${bg} ${color}`}>
                {icon}
              </span>
              <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
              <p className="text-xs leading-relaxed text-slate-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function TelehealthPage() {
  const t = await getTranslations();

  return (
    <>
      <PageHeader t={t} />
      <HowItWorks />
      <div id="doctors">
        <TelehealthClient doctors={MOCK_DOCTORS} />
      </div>
      <TrustFooter />
    </>
  );
}
