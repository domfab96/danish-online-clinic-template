'use client';

/**
 * src/components/sections/DashboardClient.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client Component — interactive widgets inside the dashboard:
 *   • Notification banner dismissal
 *   • QR token generation per appointment
 *   • Prescription refill request feedback
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useCallback } from 'react';
import {
  X,
  QrCode,
  RefreshCw,
  CheckCircle,
  AlertTriangle,
  Info,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { DashboardNotification } from '@/data/dashboard';
import { generateMockQRToken } from '@/data/dashboard';

/* ─── Notification Banner ────────────────────────────────────────────────── */

interface NotificationBannerProps {
  notifications: DashboardNotification[];
}

const NOTIF_STYLES = {
  warning: {
    container: 'bg-amber-50 ring-1 ring-amber-200',
    icon:      'text-amber-600',
    text:      'text-amber-800',
    IconComp:  AlertTriangle,
  },
  info: {
    container: 'bg-nordic-50 ring-1 ring-nordic-200',
    icon:      'text-nordic-600',
    text:      'text-nordic-800',
    IconComp:  Info,
  },
  success: {
    container: 'bg-sage-50 ring-1 ring-sage-200',
    icon:      'text-sage-600',
    text:      'text-sage-800',
    IconComp:  CheckCircle,
  },
} as const;

export function NotificationBanners({ notifications }: NotificationBannerProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());

  const visible = notifications.filter((n) => !dismissed.has(n.id));
  if (visible.length === 0) return null;

  return (
    <div className="flex flex-col gap-2 mb-6" aria-label="Notifikationer" role="region">
      {visible.map((notif) => {
        const styles = NOTIF_STYLES[notif.type];
        const Icon   = styles.IconComp;
        return (
          <div
            key={notif.id}
            role="alert"
            className={cn('flex items-start gap-3 rounded-xl px-4 py-3', styles.container)}
          >
            <Icon size={16} className={cn('mt-0.5 shrink-0', styles.icon)} aria-hidden="true" />
            <p className={cn('flex-1 text-sm leading-relaxed', styles.text)}>
              {notif.message}
            </p>
            <button
              onClick={() => setDismissed((prev) => new Set([...prev, notif.id]))}
              className="shrink-0 rounded-md p-0.5 transition-colors hover:bg-black/5"
              aria-label="Afvis notifikation"
            >
              <X size={14} className={styles.icon} aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

/* ─── QR Check-in Generator ──────────────────────────────────────────────── */

interface QRButtonProps {
  appointmentId: string;
  locationName:  string;
}

interface QRState {
  token:   string;
  expiry:  string;
  visible: boolean;
}

export function QRCheckInButton({ appointmentId, locationName }: QRButtonProps) {
  const [qrState, setQrState] = useState<QRState | null>(null);

  const generate = useCallback(() => {
    const tokenData = generateMockQRToken('usr_001', appointmentId);
    const expiry    = tokenData.expiresAt;
    const hh        = expiry.getHours().toString().padStart(2, '0');
    const mm        = expiry.getMinutes().toString().padStart(2, '0');
    setQrState({ token: tokenData.token, expiry: `${hh}:${mm}`, visible: true });
  }, [appointmentId]);

  if (!qrState?.visible) {
    return (
      <button
        onClick={generate}
        className="btn-outline btn-sm gap-1.5"
        aria-label={`Generer QR check-in kode til ${locationName}`}
      >
        <QrCode size={13} aria-hidden="true" />
        QR Check-in
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-nordic-200 bg-nordic-50 p-3" role="region" aria-label="QR Check-in kode">
      {/* Mini QR visual */}
      <div className="mx-auto mb-2 flex h-28 w-28 items-center justify-center rounded-lg bg-slate-900 p-2">
        <svg viewBox="0 0 120 120" className="h-full w-full" xmlns="http://www.w3.org/2000/svg">
          <rect width="120" height="120" fill="#0f172a"/>
          <rect x="8"  y="8"  width="38" height="38" rx="3" fill="none" stroke="white" strokeWidth="3"/>
          <rect x="16" y="16" width="22" height="22" rx="1" fill="white"/>
          <rect x="74" y="8"  width="38" height="38" rx="3" fill="none" stroke="white" strokeWidth="3"/>
          <rect x="82" y="16" width="22" height="22" rx="1" fill="white"/>
          <rect x="8"  y="74" width="38" height="38" rx="3" fill="none" stroke="white" strokeWidth="3"/>
          <rect x="16" y="82" width="22" height="22" rx="1" fill="white"/>
          <rect x="54" y="8"  width="6" height="6" fill="white"/><rect x="62" y="8"  width="6" height="6" fill="white"/>
          <rect x="54" y="54" width="6" height="6" fill="white"/><rect x="62" y="54" width="6" height="6" fill="white"/>
          <rect x="70" y="54" width="6" height="6" fill="white"/><rect x="78" y="54" width="6" height="6" fill="white"/>
          <rect x="86" y="54" width="6" height="6" fill="white"/><rect x="94" y="54" width="6" height="6" fill="white"/>
          <rect x="54" y="62" width="6" height="6" fill="white"/><rect x="70" y="62" width="6" height="6" fill="white"/>
          <rect x="86" y="62" width="6" height="6" fill="white"/>
          <rect x="54" y="70" width="6" height="6" fill="white"/><rect x="62" y="70" width="6" height="6" fill="white"/>
          <rect x="78" y="70" width="6" height="6" fill="white"/><rect x="102" y="70" width="6" height="6" fill="white"/>
          <rect x="54" y="78" width="6" height="6" fill="white"/><rect x="70" y="78" width="6" height="6" fill="white"/>
          <rect x="86" y="78" width="6" height="6" fill="white"/>
          <rect x="54" y="86" width="6" height="6" fill="white"/><rect x="62" y="86" width="6" height="6" fill="white"/>
          <rect x="78" y="86" width="6" height="6" fill="white"/><rect x="94" y="86" width="6" height="6" fill="white"/>
          <rect x="54" y="94" width="6" height="6" fill="white"/><rect x="78" y="94" width="6" height="6" fill="white"/>
          <rect x="86" y="94" width="6" height="6" fill="white"/>
          <rect x="54" y="102" width="6" height="6" fill="white"/><rect x="62" y="102" width="6" height="6" fill="white"/>
          <rect x="70" y="102" width="6" height="6" fill="white"/><rect x="86" y="102" width="6" height="6" fill="white"/>
          <rect x="102" y="102" width="6" height="6" fill="white"/>
        </svg>
      </div>
      <p className="text-center font-mono text-xs font-bold tracking-wider text-slate-900">
        {qrState.token}
      </p>
      <p className="mt-0.5 text-center text-xs text-slate-500 flex items-center justify-center gap-1">
        <Clock size={10} aria-hidden="true" />
        Udløber kl. {qrState.expiry}
      </p>
      <button
        onClick={() => setQrState(null)}
        className="mt-2 w-full text-center text-xs text-nordic-600 hover:text-nordic-800 transition-colors"
        aria-label="Skjul QR kode"
      >
        Skjul
      </button>
    </div>
  );
}

/* ─── Refill Request Button ──────────────────────────────────────────────── */

interface RefillButtonProps {
  prescriptionId:   string;
  medicationName:   string;
}

type RefillStatus = 'idle' | 'loading' | 'success' | 'error';

export function RefillRequestButton({ prescriptionId, medicationName }: RefillButtonProps) {
  const [status, setStatus] = useState<RefillStatus>('idle');

  const handleRefill = async () => {
    setStatus('loading');
    // In production: call a server action / API route
    await new Promise((r) => setTimeout(r, 1200));
    setStatus('success');
  };

  if (status === 'success') {
    return (
      <span
        className="flex items-center gap-1.5 text-xs font-medium text-sage-700"
        role="status"
        aria-live="polite"
      >
        <CheckCircle size={13} aria-hidden="true" />
        Anmodning sendt
      </span>
    );
  }

  return (
    <button
      onClick={handleRefill}
      disabled={status === 'loading'}
      className="btn-outline btn-sm gap-1.5"
      aria-label={`Anmod om fornyelse af ${medicationName}`}
      aria-busy={status === 'loading'}
    >
      <RefreshCw
        size={13}
        className={cn(status === 'loading' && 'animate-spin')}
        aria-hidden="true"
      />
      {status === 'loading' ? 'Sender...' : 'Anmod fornyelse'}
    </button>
  );
}
