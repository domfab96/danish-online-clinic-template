/**
 * src/app/layout.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Root layout for the SundhedDK Next.js application.
 *
 * Responsibilities:
 *  • Sets the HTML <html> / <body> shell with correct lang attribute (from
 *    next-intl) and Geist variable fonts.
 *  • Wraps the tree with:
 *      – NextAuth SessionProvider  (client-side auth state)
 *      – next-intl NextIntlClientProvider  (i18n messages to client components)
 *  • Renders the persistent Navbar and Footer around {children}.
 *  • Injects the GDPR cookie-consent banner.
 *  • Provides a WCAG 2.1 "skip to content" link (criterion 2.4.1).
 *  • Exports full Next.js Metadata for SEO and Open Graph.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { getLocale, getMessages } from 'next-intl/server';
import { NextIntlClientProvider } from 'next-intl';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/nextauth/route';

import '@/app/globals.css';

import AuthProvider  from '@/components/shared/AuthProvider';
import CookieBanner  from '@/components/shared/CookieBanner';
import Navbar        from '@/components/layout/Navbar';
import Footer        from '@/components/layout/Footer';

/* ─── Fonts ──────────────────────────────────────────────────────────────── */

/**
 * Geist Sans — Vercel's modern humanist typeface; excellent legibility at
 * all sizes, well-suited to clinical / professional interfaces.
 */
const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets:  ['latin'],
  display:  'swap',         // WCAG: text remains visible during font load
  preload:  true,
});

/**
 * Geist Mono — for medical codes, CPR numbers, QR tokens, result values.
 */
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets:  ['latin'],
  display:  'swap',
});

/* ─── Metadata ───────────────────────────────────────────────────────────── */

export const metadata: Metadata = {
  // ── Title template — every page can override the segment before " | " ──
  title: {
    default:  'SundhedDK — Danmarks moderne sundhedsplatform',
    template: '%s | SundhedDK',
  },
  description:
    'Book videokonsultation, find kliniker og kiosker, og administrer din ' +
    'sundhed på ét sikkert sted. GDPR-kompatibel · ISO 27001.',

  // ── Canonical & base URL ────────────────────────────────────────────────
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  ),

  // ── Open Graph ─────────────────────────────────────────────────────────
  openGraph: {
    type:        'website',
    siteName:    'SundhedDK',
    title:       'SundhedDK — Danmarks moderne sundhedsplatform',
    description: 'Sikker, tilgængelig og altid klar sundhedspleje.',
    locale:      'da_DK',
    alternateLocale: ['en_GB'],
    images: [
      {
        url:    '/og-image.png',   // place a 1200×630 image in /public
        width:  1200,
        height: 630,
        alt:    'SundhedDK — Danmarks sundhedsplatform',
      },
    ],
  },

  // ── Twitter / X card ───────────────────────────────────────────────────
  twitter: {
    card:        'summary_large_image',
    title:       'SundhedDK',
    description: 'Danmarks moderne sundhedsplatform.',
    images:      ['/og-image.png'],
  },

  // ── App manifest & icons ───────────────────────────────────────────────
  manifest: '/site.webmanifest',
  icons: {
    icon:        '/favicon.ico',
    shortcut:    '/favicon-16x16.png',
    apple:       '/apple-touch-icon.png',
  },

  // ── Robots ────────────────────────────────────────────────────────────
  robots: {
    index:              true,
    follow:             true,
    googleBot: {
      index:            true,
      follow:           true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet':    -1,
    },
  },

  // ── Extra meta ────────────────────────────────────────────────────────
  other: {
    'X-GDPR-Compliant': 'true',
    'X-Accessibility':  'WCAG-2.1-AA',
  },
};

/* ─── Viewport ───────────────────────────────────────────────────────────── */

export const viewport: Viewport = {
  themeColor:   '#0053a2',   // nordic-700 — matches browser toolbar on mobile
  width:        'device-width',
  initialScale: 1,
  // Prevents iOS auto-zoom on inputs (accessibility trade-off: keep ≥ 16px font)
  maximumScale: 5,
};

/* ─── Layout ─────────────────────────────────────────────────────────────── */

interface RootLayoutProps {
  children: React.ReactNode;
}

export default async function RootLayout({ children }: RootLayoutProps) {
  /*
   * Server-side data fetching — both run in parallel via Promise.all so
   * they don't waterfall.
   */
  const [locale, messages, session] = await Promise.all([
    getLocale(),
    getMessages(),
    getServerSession(authOptions),
  ]);

  // Used for the skip link — kept in one place so it matches <main id="…">
  const MAIN_CONTENT_ID = 'main-content';

  return (
    <html
      lang={locale}
      /*
       * suppressHydrationWarning: next-themes or dark-mode class toggling can
       * cause a mismatch between server and client on the <html> element; this
       * suppresses the harmless React warning without masking real errors.
       */
      suppressHydrationWarning
    >
      <body
        className={`
          ${geistSans.variable} ${geistMono.variable}
          font-sans bg-background text-foreground antialiased
          min-h-screen flex flex-col
        `}
      >
        {/* ── Providers ─────────────────────────────────────────────────── */}
        <AuthProvider session={session}>
          <NextIntlClientProvider locale={locale} messages={messages}>

            {/* ── WCAG 2.1 criterion 2.4.1: Skip Navigation ─────────────── */}
            <a href={`#${MAIN_CONTENT_ID}`} className="skip-link">
              Spring til indhold
            </a>

            {/* ── Persistent Navbar ─────────────────────────────────────── */}
            <Navbar />

            {/* ── Page content ──────────────────────────────────────────── */}
            {/*
             * role="main" + id allow the skip-link above to jump here.
             * pt-16 offsets the fixed navbar height (h-16 = 64px).
             * flex-1 pushes the footer to the bottom of the viewport.
             */}
            <main
              id={MAIN_CONTENT_ID}
              role="main"
              className="flex-1 pt-16"
              tabIndex={-1}
            >
              {children}
            </main>

            {/* ── Persistent Footer ─────────────────────────────────────── */}
            <Footer />

            {/* ── GDPR Cookie Consent Banner ────────────────────────────── */}
            <CookieBanner />

          </NextIntlClientProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
