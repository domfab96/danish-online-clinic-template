import createMiddleware from 'next-intl/middleware';
import { locales, defaultLocale } from '@/lib/i18n';

export default createMiddleware({
  locales,
  defaultLocale,
  // Prefix every locale except the default (da) — so /en/... works, / is Danish
  localePrefix: 'as-needed',
});

export const config = {
  // Match every pathname except static assets, api routes, and _next internals
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
