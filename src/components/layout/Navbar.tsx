'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslations, useLocale } from 'next-intl';
import { signOut, useSession } from 'next-auth/react';
import { useState, useEffect, useRef } from 'react';
import {
  Cross2Icon,
  HamburgerMenuIcon,
} from '@radix-ui/react-icons';
import {
  Heart,
  MapPin,
  Video,
  LayoutDashboard,
  LogIn,
  LogOut,
  ChevronDown,
  Phone,
  Globe,
  User,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { locales, type Locale } from '@/lib/i18n';

/* ─── Types ──────────────────────────────────────────────────────────────── */
interface NavLink {
  key: string;
  href: string;
  icon: React.ReactNode;
}

/* ─── Constants ──────────────────────────────────────────────────────────── */
const NAV_LINKS: NavLink[] = [
  { key: 'telehealth', href: '/telehealth', icon: <Video size={15} /> },
  { key: 'locations',  href: '/locations',  icon: <MapPin size={15} /> },
  { key: 'dashboard',  href: '/dashboard',  icon: <LayoutDashboard size={15} /> },
];

const LOCALE_LABELS: Record<Locale, string> = {
  da: 'DA',
  en: 'EN',
};

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function Navbar() {
  const t          = useTranslations('nav');
  const locale     = useLocale() as Locale;
  const pathname   = usePathname();
  const router     = useRouter();
  const { data: session } = useSession();

  const [mobileOpen,  setMobileOpen]  = useState(false);
  const [scrolled,    setScrolled]    = useState(false);
  const [langOpen,    setLangOpen]    = useState(false);
  const [userOpen,    setUserOpen]    = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  /* ── Scroll detection for nav background ── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  /* ── Close dropdowns on outside click ── */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  /* ── Close mobile menu on route change ── */
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  /* ── Language switcher ── */
  const switchLocale = (next: Locale) => {
    setLangOpen(false);
    // Strip leading locale prefix if present, then rebuild
    const segments = pathname.split('/');
    const hasLocalePrefix = locales.includes(segments[1] as Locale);
    const bare = hasLocalePrefix ? '/' + segments.slice(2).join('/') : pathname;
    const nextPath = next === 'da' ? bare || '/' : `/${next}${bare || '/'}`;
    router.push(nextPath);
  };

  /* ── Active link detection ── */
  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  /* ── Shared nav link classes ── */
  const linkCls = (href: string) =>
    cn(
      'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150',
      isActive(href)
        ? 'bg-nordic-50 text-nordic-700'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900',
    );

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        scrolled
          ? 'glass shadow-soft-sm border-b border-slate-200/60'
          : 'bg-transparent border-b border-transparent',
      )}
      role="banner"
    >
      <div className="container-page">
        <nav
          className="flex h-16 items-center justify-between"
          aria-label="Primær navigation"
        >
          {/* ── Logo ─────────────────────────────────────────────────────── */}
          <Link
            href="/"
            className="flex items-center gap-2.5 focus-visible:rounded-lg"
            aria-label="SundhedDK — gå til forsiden"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-nordic-700 shadow-soft-sm">
              <Heart size={16} className="text-white" strokeWidth={2.5} />
            </span>
            <span className="hidden font-semibold tracking-tight text-slate-900 sm:block">
              Sundhed<span className="text-nordic-600">DK</span>
            </span>
          </Link>

          {/* ── Desktop links ─────────────────────────────────────────────── */}
          <ul className="hidden items-center gap-1 md:flex" role="list">
            <li>
              <Link href="/" className={linkCls('/')}>
                {t('home')}
              </Link>
            </li>
            {NAV_LINKS.map(({ key, href, icon }) => (
              <li key={key}>
                <Link href={href} className={linkCls(href)}>
                  {icon}
                  {t(key as Parameters<typeof t>[0])}
                </Link>
              </li>
            ))}
          </ul>

          {/* ── Desktop actions ───────────────────────────────────────────── */}
          <div className="hidden items-center gap-2 md:flex">
            {/* Emergency pill */}
            <a
              href="tel:1813"
              className="badge-red mr-1 flex items-center gap-1.5 py-1 text-xs font-semibold"
              aria-label="Ring til akutlinjen 1813"
            >
              <Phone size={11} aria-hidden="true" />
              1813
            </a>

            {/* Language switcher */}
            <div ref={langRef} className="relative">
              <button
                onClick={() => setLangOpen((o) => !o)}
                aria-expanded={langOpen}
                aria-haspopup="listbox"
                aria-label="Vælg sprog"
                className="btn-ghost btn-sm flex items-center gap-1 text-slate-600"
              >
                <Globe size={14} aria-hidden="true" />
                {LOCALE_LABELS[locale]}
                <ChevronDown
                  size={12}
                  className={cn('transition-transform duration-150', langOpen && 'rotate-180')}
                  aria-hidden="true"
                />
              </button>

              {langOpen && (
                <ul
                  role="listbox"
                  aria-label="Sprogvælger"
                  className="absolute right-0 top-full mt-1 min-w-[7rem] overflow-hidden rounded-xl border border-border bg-white shadow-soft-md"
                >
                  {locales.map((loc) => (
                    <li key={loc} role="option" aria-selected={loc === locale}>
                      <button
                        onClick={() => switchLocale(loc)}
                        className={cn(
                          'flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors',
                          loc === locale
                            ? 'bg-nordic-50 font-semibold text-nordic-700'
                            : 'text-slate-700 hover:bg-slate-50',
                        )}
                      >
                        <span className="text-base">{loc === 'da' ? '🇩🇰' : '🇬🇧'}</span>
                        {loc === 'da' ? 'Dansk' : 'English'}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Authenticated: user menu */}
            {session?.user ? (
              <div ref={userRef} className="relative">
                <button
                  onClick={() => setUserOpen((o) => !o)}
                  aria-expanded={userOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-soft-sm hover:bg-slate-50 transition-colors"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-nordic-100 text-nordic-700">
                    <User size={13} />
                  </span>
                  <span className="max-w-[120px] truncate">{session.user.name}</span>
                  <ChevronDown
                    size={12}
                    className={cn('transition-transform duration-150', userOpen && 'rotate-180')}
                    aria-hidden="true"
                  />
                </button>

                {userOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-1 min-w-[13rem] overflow-hidden rounded-xl border border-border bg-white shadow-soft-md"
                  >
                    <div className="border-b border-border px-3 py-2.5">
                      <p className="text-xs text-muted-foreground">Logget ind som</p>
                      <p className="text-sm font-medium text-slate-900 truncate">{session.user.email}</p>
                    </div>
                    <div className="p-1">
                      <Link
                        href="/dashboard"
                        role="menuitem"
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <LayoutDashboard size={14} aria-hidden="true" />
                        {t('dashboard')}
                      </Link>
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        role="menuitem"
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut size={14} aria-hidden="true" />
                        {t('logout')}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Unauthenticated: sign-in button */
              <Link href="/login" className="btn-primary btn-sm">
                <LogIn size={14} aria-hidden="true" />
                {t('login')}
              </Link>
            )}
          </div>

          {/* ── Mobile hamburger ──────────────────────────────────────────── */}
          <button
            className="btn-ghost btn-sm md:hidden"
            aria-label={mobileOpen ? 'Luk menu' : 'Åbn menu'}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            {mobileOpen
              ? <Cross2Icon className="h-5 w-5" aria-hidden="true" />
              : <HamburgerMenuIcon className="h-5 w-5" aria-hidden="true" />
            }
          </button>
        </nav>
      </div>

      {/* ── Mobile drawer ─────────────────────────────────────────────────── */}
      <div
        id="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Mobilmenu"
        className={cn(
          'md:hidden overflow-hidden transition-all duration-300 ease-in-out',
          mobileOpen ? 'max-h-screen border-t border-border glass' : 'max-h-0',
        )}
      >
        <nav className="container-page flex flex-col gap-1 py-4">
          <Link href="/" className={cn(linkCls('/'), 'w-full')}>
            {t('home')}
          </Link>
          {NAV_LINKS.map(({ key, href, icon }) => (
            <Link key={key} href={href} className={cn(linkCls(href), 'w-full')}>
              {icon}
              {t(key as Parameters<typeof t>[0])}
            </Link>
          ))}

          <hr className="my-2 border-border" />

          {/* Mobile language toggle */}
          <div className="flex gap-2">
            {locales.map((loc) => (
              <button
                key={loc}
                onClick={() => switchLocale(loc)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm font-medium transition-colors',
                  loc === locale
                    ? 'bg-nordic-50 text-nordic-700'
                    : 'text-slate-600 hover:bg-slate-50',
                )}
              >
                <Globe size={13} aria-hidden="true" />
                {loc === 'da' ? '🇩🇰 Dansk' : '🇬🇧 English'}
              </button>
            ))}
          </div>

          {/* Mobile auth */}
          {session?.user ? (
            <>
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 mt-1">
                <Shield size={14} className="text-sage-600 shrink-0" aria-hidden="true" />
                <span className="text-xs text-slate-600 truncate">
                  {session.user.email}
                </span>
              </div>
              <button
                onClick={() => signOut({ callbackUrl: '/' })}
                className="btn-ghost w-full justify-start text-red-600 hover:bg-red-50"
              >
                <LogOut size={14} aria-hidden="true" />
                {t('logout')}
              </button>
            </>
          ) : (
            <Link href="/login" className="btn-primary mt-1 w-full">
              <LogIn size={14} aria-hidden="true" />
              {t('login')}
            </Link>
          )}

          {/* Mobile emergency */}
          <a
            href="tel:1813"
            className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-red-50 py-2.5 text-sm font-semibold text-red-700 ring-1 ring-red-200"
            aria-label="Ring til akutlinjen 1813"
          >
            <Phone size={14} aria-hidden="true" />
            {t('emergency')}
          </a>
        </nav>
      </div>
    </header>
  );
}
