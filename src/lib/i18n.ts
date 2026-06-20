import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

/** Supported locales — add more here as needed */
export const locales = ['da', 'en'] as const;
export type Locale = (typeof locales)[number];

/** Default / fallback locale */
export const defaultLocale: Locale = 'da';

export default getRequestConfig(async ({ locale }) => {
  // Validate that the incoming locale is supported
  if (!locales.includes(locale as Locale)) notFound();

  return {
    messages: (await import(`@/messages/${locale}.json`)).default,
  };
});
