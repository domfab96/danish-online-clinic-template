'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { Cookie, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const STORAGE_KEY = 'sundhedsdk_cookie_consent';

type ConsentState = 'accepted' | 'declined' | null;

export default function CookieBanner() {
  const t = useTranslations('cookie');
  const [consent, setConsent] = useState<ConsentState>(null);
  const [visible, setVisible] = useState(false);

  /* Read stored consent on mount — avoids flash */
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as ConsentState;
    if (!stored) {
      // Small delay so the banner animates in after paint
      const id = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(id);
    }
    setConsent(stored);
  }, []);

  const handleConsent = (value: 'accepted' | 'declined') => {
    localStorage.setItem(STORAGE_KEY, value);
    setConsent(value);
    setVisible(false);
    // In production: fire your consent management platform event here
  };

  if (consent !== null || !visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Cookie-samtykke"
      aria-describedby="cookie-desc"
      className={cn(
        'fixed bottom-4 left-4 right-4 z-[60] mx-auto max-w-2xl',
        'animate-slide-up',
      )}
    >
      <div className="glass rounded-2xl border border-slate-200/80 p-5 shadow-soft-xl">
        <div className="flex items-start gap-4">
          {/* Icon */}
          <span
            className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-nordic-50 text-nordic-700"
            aria-hidden="true"
          >
            <Cookie size={18} />
          </span>

          {/* Body */}
          <div className="flex-1 min-w-0">
            <p
              id="cookie-desc"
              className="text-sm leading-relaxed text-slate-700"
            >
              {t('message')}{' '}
              <Link
                href="/cookies"
                className="font-medium text-nordic-600 underline underline-offset-2 hover:text-nordic-700 focus-visible:rounded-sm"
              >
                {t('learn_more')}
              </Link>
            </p>

            {/* GDPR note */}
            <p className="mt-1 text-xs text-slate-500">
              Behandles under GDPR art. 7 & 9 · ePrivacy-direktivet
            </p>

            {/* Actions */}
            <div className="mt-3.5 flex flex-wrap gap-2">
              <button
                onClick={() => handleConsent('accepted')}
                className="btn-primary btn-sm"
              >
                {t('accept')}
              </button>
              <button
                onClick={() => handleConsent('declined')}
                className="btn-outline btn-sm"
              >
                {t('decline')}
              </button>
            </div>
          </div>

          {/* Dismiss without choosing (treated as declined) */}
          <button
            onClick={() => handleConsent('declined')}
            className="btn-ghost btn-sm shrink-0 text-slate-400 hover:text-slate-600"
            aria-label="Luk cookie-banner (afvis)"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
