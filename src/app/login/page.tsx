/**
 * src/app/login/page.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Login — Server Component shell.
 *
 *  • If the user already has an active session they are redirected server-side
 *    to /dashboard — no flash, no layout shift.
 *  • Two-column layout: left branding panel (decorative), right <LoginForm>.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata }    from 'next';
import { redirect }         from 'next/navigation';
import { getServerSession } from 'next-auth';
import { getTranslations }  from 'next-intl/server';
import Link                 from 'next/link';
import {
  Heart,
  CheckCircle,
  ShieldCheck,
  Video,
  LayoutDashboard,
  MapPin,
} from 'lucide-react';

import { authOptions } from '@/app/api/auth/nextauth/route';
import LoginForm       from '@/components/sections/LoginForm';

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  title:       'Log ind',
  description: 'Sikker adgang til din SundhedDK patientportal via MitID eller e-mail.',
  robots:      { index: false, follow: false },
};

/* ─── Benefits shown in the left panel ──────────────────────────────────── */

const BENEFITS = [
  { icon: Video,           text: 'Book videokonsultation med en læge inden for 10 min' },
  { icon: LayoutDashboard, text: 'Se dine testresultater og recepter på ét sted'      },
  { icon: MapPin,          text: 'Find nærmeste klinik og generer QR check-in kode'    },
  { icon: ShieldCheck,     text: 'GDPR-beskyttet · ISO 27001 · Ende-til-ende krypteret' },
];

/* ─── Page ───────────────────────────────────────────────────────────────── */

export default async function LoginPage() {
  const session = await getServerSession(authOptions);
  if (session) redirect('/dashboard');

  const t = await getTranslations('login');

  return (
    <div className="flex min-h-[calc(100vh-4rem)] bg-white">

      {/* ── Left branding panel (hidden on mobile) ──────────────────────── */}
      <div
        aria-hidden="true"
        className="hidden w-[45%] flex-col justify-between bg-hero-gradient p-10 lg:flex xl:p-14"
      >
        <Link href="/" className="inline-flex items-center gap-2.5" tabIndex={-1}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Heart size={18} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="font-semibold text-white text-lg tracking-tight">
            Sundhed<span className="text-nordic-300">DK</span>
          </span>
        </Link>

        <div>
          <h2 className="text-3xl font-bold leading-tight text-white xl:text-4xl">
            Din sundhed,<br />
            <span className="italic text-nordic-300">din portal.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-300 max-w-xs">
            Log ind for at se aftaler, resultater og recepter — eller book en
            konsultation med en speciallæge inden for få minutter.
          </p>

          <ul className="mt-8 flex flex-col gap-3">
            {BENEFITS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-sm text-slate-300">
                <CheckCircle size={15} className="mt-0.5 shrink-0 text-sage-400" />
                {text}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-wrap gap-2">
          {['GDPR', 'ISO 27001', 'WCAG 2.1 AA'].map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs text-white/70"
            >
              {badge}
            </span>
          ))}
        </div>
      </div>

      {/* ── Right form panel ────────────────────────────────────────────── */}
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-10 sm:px-8">

        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 lg:hidden"
          aria-label="SundhedDK — gå til forsiden"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-nordic-700">
            <Heart size={16} className="text-white" strokeWidth={2.5} />
          </span>
          <span className="font-semibold tracking-tight text-slate-900">
            Sundhed<span className="text-nordic-600">DK</span>
          </span>
        </Link>

        <div className="mb-7 w-full max-w-sm">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{t('title')}</h1>
          <p className="mt-1.5 text-sm text-slate-500">{t('subtitle')}</p>
        </div>

        <LoginForm />

        <Link href="/" className="mt-8 text-xs text-slate-400 hover:text-slate-600 transition-colors">
          ← Tilbage til forsiden
        </Link>
      </div>
    </div>
  );
}
