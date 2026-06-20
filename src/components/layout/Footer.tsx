import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Heart, Phone, Shield, Globe, Lock } from 'lucide-react';

export default function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');

  return (
    <footer
      className="border-t border-border bg-slate-900 text-slate-400"
      role="contentinfo"
      aria-label="Sidefod"
    >
      <div className="container-page py-14">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* ── Brand ───────────────────────────────────────────────────── */}
          <div className="lg:col-span-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 mb-4 group focus-visible:rounded-md"
              aria-label="SundhedDK — gå til forsiden"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-nordic-700">
                <Heart size={16} className="text-white" strokeWidth={2.5} />
              </span>
              <span className="font-semibold text-white">
                Sundhed<span className="text-nordic-400">DK</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed">{t('description')}</p>

            {/* Compliance badges */}
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="badge badge-slate text-xs">
                <Shield size={10} aria-hidden="true" /> GDPR
              </span>
              <span className="badge badge-slate text-xs">
                <Lock size={10} aria-hidden="true" /> ISO 27001
              </span>
              <span className="badge badge-slate text-xs">
                <Globe size={10} aria-hidden="true" /> WCAG 2.1 AA
              </span>
            </div>
          </div>

          {/* ── Services ────────────────────────────────────────────────── */}
          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              {t('links_services')}
            </h2>
            <ul className="space-y-2.5 text-sm" role="list">
              {[
                { label: tNav('telehealth'), href: '/telehealth' },
                { label: tNav('locations'),  href: '/locations'  },
                { label: tNav('dashboard'),  href: '/dashboard'  },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="transition-colors hover:text-slate-100 focus-visible:rounded-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Legal ───────────────────────────────────────────────────── */}
          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              {t('links_legal')}
            </h2>
            <ul className="space-y-2.5 text-sm" role="list">
              {[
                { label: t('privacy'),       href: '/privacy' },
                { label: t('cookies'),       href: '/cookies' },
                { label: t('accessibility'), href: '/accessibility' },
                { label: t('gdpr'),          href: '/gdpr' },
              ].map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="transition-colors hover:text-slate-100 focus-visible:rounded-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ── Emergency ───────────────────────────────────────────────── */}
          <div>
            <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-slate-200">
              {t('emergency_line')}
            </h2>
            <a
              href="tel:1813"
              className="flex items-center gap-2.5 rounded-xl bg-red-900/40 px-4 py-3 text-red-300 ring-1 ring-red-800 transition-colors hover:bg-red-900/60 focus-visible:rounded-xl"
              aria-label="Ring til den medicinske akutlinje: 1813"
            >
              <Phone size={18} aria-hidden="true" className="shrink-0" />
              <div>
                <p className="text-lg font-bold text-red-200 leading-none">1813</p>
                <p className="mt-0.5 text-xs">Medicinsk akutlinje</p>
              </div>
            </a>
            <a
              href="tel:112"
              className="mt-2 flex items-center gap-2.5 rounded-xl bg-red-900/70 px-4 py-3 text-red-200 ring-1 ring-red-700 transition-colors hover:bg-red-900/90 focus-visible:rounded-xl"
              aria-label="Ring 112 ved livsfare"
            >
              <Phone size={18} aria-hidden="true" className="shrink-0" />
              <div>
                <p className="text-lg font-bold text-white leading-none">112</p>
                <p className="mt-0.5 text-xs">Livsfare — ring straks</p>
              </div>
            </a>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ──────────────────────────────────────────────────── */}
      <div className="border-t border-slate-800">
        <div className="container-page flex flex-col gap-2 py-5 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {t('copyright')}</p>
          <p className="text-slate-600">
            Drevet med ❤ i Danmark · Alle sundhedsdata er GDPR-beskyttede
          </p>
        </div>
      </div>
    </footer>
  );
}
