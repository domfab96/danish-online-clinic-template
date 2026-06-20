'use client';

/**
 * src/components/sections/TelehealthClient.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client Component — owns all interactivity for the Telehealth page:
 *   • Specialty filter tabs
 *   • Doctor card grid with availability status
 *   • Booking modal (specialty → doctor → time slot → confirm)
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState, useMemo } from 'react';
import {
  Video,
  Clock,
  Star,
  X,
  ArrowRight,
  CheckCircle,
  HeartPulse,
  Brain,
  Baby,
  Stethoscope,
  Smile,
  Languages,
  Calendar,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Doctor } from '@/data/doctors';

/* ─── Types ──────────────────────────────────────────────────────────────── */

type Specialty = 'all' | 'general' | 'cardiology' | 'pediatrics' | 'neurology' | 'mental_health';

interface TimeSlot {
  time:      string;
  available: boolean;
}

interface BookingState {
  step:      1 | 2 | 3;   // 1=select-time, 2=confirm, 3=success
  doctor:    Doctor;
  slot:      TimeSlot | null;
}

/* ─── Constants ──────────────────────────────────────────────────────────── */

const SPECIALTY_TABS: { value: Specialty; label: string; icon: React.ReactNode }[] = [
  { value: 'all',          label: 'Alle specialer',  icon: <Stethoscope size={13} aria-hidden="true" /> },
  { value: 'general',      label: 'Almen Praksis',   icon: <Stethoscope size={13} aria-hidden="true" /> },
  { value: 'cardiology',   label: 'Kardiologi',      icon: <HeartPulse  size={13} aria-hidden="true" /> },
  { value: 'pediatrics',   label: 'Pædiatri',        icon: <Baby        size={13} aria-hidden="true" /> },
  { value: 'neurology',    label: 'Neurologi',       icon: <Brain       size={13} aria-hidden="true" /> },
  { value: 'mental_health',label: 'Mental Sundhed',  icon: <Smile       size={13} aria-hidden="true" /> },
];

const TIME_SLOTS: TimeSlot[] = [
  { time: '09:00', available: true  },
  { time: '09:30', available: false },
  { time: '10:00', available: true  },
  { time: '10:30', available: true  },
  { time: '11:00', available: false },
  { time: '11:30', available: true  },
  { time: '13:00', available: true  },
  { time: '13:30', available: true  },
  { time: '14:00', available: false },
  { time: '14:30', available: true  },
  { time: '15:00', available: true  },
  { time: '15:30', available: false },
];

const LANGUAGE_LABELS: Record<string, string> = {
  da: '🇩🇰 DA',
  en: '🇬🇧 EN',
  de: '🇩🇪 DE',
  ar: '🇸🇦 AR',
};

/* ─── Helper components ──────────────────────────────────────────────────── */

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`Rating: ${rating} ud af 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          size={12}
          aria-hidden="true"
          className={cn(
            i < Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200',
          )}
        />
      ))}
    </span>
  );
}

/* ─── Booking Modal ──────────────────────────────────────────────────────── */

function BookingModal({
  booking,
  onClose,
  onSelectSlot,
  onConfirm,
}: {
  booking:      BookingState;
  onClose:      () => void;
  onSelectSlot: (slot: TimeSlot) => void;
  onConfirm:    () => void;
}) {
  const doc = booking.doctor;
  const today = new Date().toLocaleDateString('da-DK', {
    weekday: 'long', day: 'numeric', month: 'long',
  });
  // Capitalise first letter
  const todayLabel = today.charAt(0).toUpperCase() + today.slice(1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" aria-hidden="true" />

      {/* Panel */}
      <div className="relative w-full max-w-lg rounded-2xl bg-white shadow-soft-xl animate-slide-up max-h-[90vh] overflow-y-auto">

        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-6 py-4">
          <div>
            <h2 id="booking-modal-title" className="text-base font-semibold text-slate-900">
              {booking.step === 3 ? 'Booking bekræftet! 🎉' : 'Book videokonsultation'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">{doc.name} · {doc.specialtyLabel}</p>
          </div>
          <button onClick={onClose} className="btn-ghost btn-sm -mr-1" aria-label="Luk booking">
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="px-6 py-5">

          {/* Step 1: Select time slot */}
          {booking.step === 1 && (
            <>
              <p className="mb-4 text-sm font-medium text-slate-700">
                Vælg et tidspunkt — {todayLabel}
              </p>

              <div
                className="grid grid-cols-3 gap-2"
                role="group"
                aria-label="Tilgængelige tider"
              >
                {TIME_SLOTS.map((slot) => (
                  <button
                    key={slot.time}
                    disabled={!slot.available}
                    onClick={() => slot.available && onSelectSlot(slot)}
                    aria-pressed={booking.slot?.time === slot.time}
                    aria-label={`${slot.time}${!slot.available ? ' — ikke tilgængeligt' : ''}`}
                    className={cn(
                      'rounded-lg border px-3 py-2.5 text-sm font-medium transition-all duration-150',
                      !slot.available
                        ? 'cursor-not-allowed border-border bg-slate-50 text-slate-300 line-through'
                        : booking.slot?.time === slot.time
                          ? 'border-nordic-600 bg-nordic-700 text-white shadow-soft-sm'
                          : 'border-border bg-white text-slate-700 hover:border-nordic-400 hover:bg-nordic-50',
                    )}
                  >
                    {slot.time}
                    {!slot.available && <span className="sr-only"> — optaget</span>}
                  </button>
                ))}
              </div>

              <div className="mt-3 flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-nordic-700 inline-block" aria-hidden="true" /> Valgt</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-slate-100 border border-slate-200 inline-block" aria-hidden="true" /> Tilgængeligt</span>
                <span className="flex items-center gap-1"><span className="h-2 w-2 rounded bg-slate-50 border border-border inline-block line-through" aria-hidden="true" /> Optaget</span>
              </div>

              <button
                onClick={onConfirm}
                disabled={!booking.slot}
                className="btn-primary mt-5 w-full justify-center"
                aria-disabled={!booking.slot}
              >
                <Calendar size={15} aria-hidden="true" />
                {booking.slot ? `Bekræft ${booking.slot.time}` : 'Vælg et tidspunkt'}
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </>
          )}

          {/* Step 2: Confirm */}
          {booking.step === 2 && (
            <>
              <div className="rounded-xl bg-nordic-50 p-4 ring-1 ring-nordic-100 mb-5">
                <dl className="space-y-2 text-sm">
                  {[
                    { label: 'Læge',     value: doc.name },
                    { label: 'Speciale', value: doc.specialtyLabel },
                    { label: 'Dato',     value: todayLabel },
                    { label: 'Tid',      value: booking.slot?.time },
                    { label: 'Format',   value: 'Videokonsultation (krypteret)' },
                  ].map(({ label, value }) => (
                    <div key={label} className="flex justify-between gap-4">
                      <dt className="text-slate-500">{label}</dt>
                      <dd className="font-medium text-slate-900 text-right">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mb-5 rounded-lg bg-sage-50 px-3 py-2.5 text-xs leading-relaxed text-sage-700 ring-1 ring-sage-100">
                <Shield size={12} className="inline-block mr-1" aria-hidden="true" />
                Videomødet er ende-til-ende krypteret og behandles under GDPR art. 9.
                Ingen tredjepart har adgang.
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => onSelectSlot(booking.slot!)}   // go back
                  className="btn-outline flex-1"
                >
                  Tilbage
                </button>
                <button onClick={onConfirm} className="btn-primary flex-1 justify-center">
                  <CheckCircle size={15} aria-hidden="true" />
                  Bekræft booking
                </button>
              </div>
            </>
          )}

          {/* Step 3: Success */}
          {booking.step === 3 && (
            <div className="flex flex-col items-center gap-4 py-4 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sage-50 ring-4 ring-sage-100">
                <CheckCircle size={32} className="text-sage-600" aria-hidden="true" />
              </div>
              <div>
                <p className="text-lg font-semibold text-slate-900">Aftale oprettet!</p>
                <p className="mt-1 text-sm text-slate-500">
                  Du modtager en bekræftelse på din e-mail med link til videomødet.
                </p>
              </div>
              <div className="w-full rounded-xl bg-slate-50 p-4 text-left text-sm ring-1 ring-border">
                <p className="font-medium text-slate-900">{doc.name}</p>
                <p className="text-slate-500">{todayLabel} · kl. {booking.slot?.time}</p>
                <p className="mt-1 text-xs text-nordic-600 flex items-center gap-1">
                  <Video size={12} aria-hidden="true" /> Link sendes til din e-mail
                </p>
              </div>
              <button onClick={onClose} className="btn-primary w-full justify-center mt-2">
                Luk
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Doctor Card ────────────────────────────────────────────────────────── */

function DoctorCard({
  doc,
  onBook,
}: {
  doc:    Doctor;
  onBook: (doc: Doctor) => void;
}) {
  return (
    <article
      className="card flex flex-col gap-4 p-5 hover:shadow-soft-md transition-shadow duration-200"
      aria-label={`${doc.name}, ${doc.specialtyLabel}`}
    >
      {/* Header */}
      <div className="flex items-start gap-3">
        {/* Avatar */}
        <div
          className={cn(
            'flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl ring-2',
            doc.available
              ? 'ring-emerald-200 bg-emerald-50'
              : 'ring-slate-200 bg-slate-50',
          )}
          aria-hidden="true"
        >
          {doc.gender === 'female' ? '👩‍⚕️' : '👨‍⚕️'}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-slate-900 leading-snug truncate">
            {doc.name}
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">{doc.specialtyLabel}</p>
          <div className="mt-1 flex items-center gap-1.5">
            <StarRating rating={doc.rating} />
            <span className="text-xs text-slate-400">
              {doc.rating} ({doc.reviewCount})
            </span>
          </div>
        </div>

        {/* Availability dot + wait */}
        <div className="shrink-0 text-right">
          <span
            className={cn(
              'status-dot mb-1 block ml-auto',
              doc.available ? 'status-dot-green' : 'status-dot-amber',
            )}
            aria-label={doc.available ? 'Tilgængelig nu' : `Ventetid: ${doc.waitMinutes} minutter`}
          />
          <p className="text-xs text-slate-500">
            {doc.available ? 'Nu' : `${doc.waitMinutes} min`}
          </p>
        </div>
      </div>

      {/* Details */}
      <dl className="grid grid-cols-2 gap-2 text-xs">
        <div className="flex flex-col gap-0.5">
          <dt className="text-slate-400">Erfaring</dt>
          <dd className="font-medium text-slate-700">{doc.yearsExperience} år</dd>
        </div>
        <div className="flex flex-col gap-0.5">
          <dt className="flex items-center gap-1 text-slate-400">
            <Languages size={11} aria-hidden="true" /> Sprog
          </dt>
          <dd className="font-medium text-slate-700">
            {doc.languages.map((l) => LANGUAGE_LABELS[l] ?? l.toUpperCase()).join(' ')}
          </dd>
        </div>
      </dl>

      {/* Availability bar */}
      <div className="flex items-center gap-2 text-xs">
        <Clock size={12} className="shrink-0 text-slate-400" aria-hidden="true" />
        <span className="text-slate-500">
          {doc.available ? 'Tilgængelig nu' : `Næste ledige: ${doc.waitMinutes} min`}
        </span>
        <div className="ml-auto h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
          <div
            className={cn(
              'h-full rounded-full',
              doc.available ? 'w-full bg-emerald-400' : 'w-1/2 bg-amber-400',
            )}
            aria-hidden="true"
          />
        </div>
      </div>

      {/* Book button */}
      <button
        onClick={() => onBook(doc)}
        className={cn(
          'btn w-full justify-center mt-auto',
          doc.available ? 'btn-primary' : 'btn-outline',
        )}
        aria-label={`Book videokonsultation med ${doc.name}`}
      >
        <Video size={14} aria-hidden="true" />
        {doc.available ? 'Book nu' : 'Kom i kø'}
      </button>
    </article>
  );
}

/* ─── Main Component ─────────────────────────────────────────────────────── */

interface Props {
  doctors: Doctor[];
}

export default function TelehealthClient({ doctors }: Props) {
  const [activeSpecialty, setActiveSpecialty] = useState<Specialty>('all');
  const [booking, setBooking] = useState<BookingState | null>(null);

  /* Filtered doctors */
  const filtered = useMemo(
    () =>
      activeSpecialty === 'all'
        ? doctors
        : doctors.filter((d) => d.specialty === activeSpecialty),
    [doctors, activeSpecialty],
  );

  /* Available count for live info strip */
  const availableCount = doctors.filter((d) => d.available).length;

  /* Booking actions */
  const openBooking = (doc: Doctor) =>
    setBooking({ step: 1, doctor: doc, slot: null });

  const handleSelectSlot = (slot: TimeSlot) =>
    setBooking((prev) => prev ? { ...prev, slot, step: prev.step === 1 ? 1 : 1 } : null);

  const handleConfirm = () => {
    setBooking((prev) => {
      if (!prev) return null;
      if (prev.step === 1 && prev.slot) return { ...prev, step: 2 };
      if (prev.step === 2) return { ...prev, step: 3 };
      return prev;
    });
  };

  return (
    <>
      {/* ── Live info strip ───────────────────────────────────────────────── */}
      <div className="border-b border-border bg-white">
        <div className="container-page">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-sm text-slate-600">
            <span className="flex items-center gap-2">
              <span className="status-dot-green" aria-hidden="true" />
              <strong className="text-slate-900">{availableCount}</strong> læger tilgængelige nu
            </span>
            <span aria-hidden="true" className="hidden sm:block text-slate-300">|</span>
            <span className="flex items-center gap-1.5">
              <Clock size={14} className="text-slate-400" aria-hidden="true" />
              Gennemsnitlig ventetid: <strong className="text-slate-900">8 min</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:block text-slate-300">|</span>
            <span className="flex items-center gap-1.5">
              <Shield size={14} className="text-sage-500" aria-hidden="true" />
              Ende-til-ende krypteret · GDPR art. 9
            </span>
          </div>
        </div>
      </div>

      {/* ── Specialty filter tabs ─────────────────────────────────────────── */}
      <div className="sticky top-16 z-30 border-b border-border bg-white/90 backdrop-blur-md">
        <div className="container-page">
          <div
            role="tablist"
            aria-label="Filtrer efter speciale"
            className="flex gap-1 overflow-x-auto py-3 no-scrollbar"
          >
            {SPECIALTY_TABS.map(({ value, label, icon }) => (
              <button
                key={value}
                role="tab"
                aria-selected={activeSpecialty === value}
                onClick={() => setActiveSpecialty(value)}
                className={cn(
                  'flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-all duration-150 whitespace-nowrap',
                  activeSpecialty === value
                    ? 'bg-nordic-700 text-white shadow-soft-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                {icon}
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Doctor grid ───────────────────────────────────────────────────── */}
      <div className="container-page py-8">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <span className="text-5xl" aria-hidden="true">🔍</span>
            <p className="text-lg font-medium text-slate-700">Ingen læger fundet</p>
            <p className="text-sm text-slate-500">Ingen læger matcher det valgte speciale.</p>
            <button onClick={() => setActiveSpecialty('all')} className="btn-outline btn-sm mt-2">
              Se alle læger
            </button>
          </div>
        ) : (
          <>
            <p
              className="mb-5 text-sm text-slate-500"
              aria-live="polite"
              aria-atomic="true"
            >
              {filtered.length} {filtered.length === 1 ? 'læge' : 'læger'} ·{' '}
              {filtered.filter((d) => d.available).length} tilgængelige nu
            </p>

            <ul
              className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
              role="list"
              aria-label="Tilgængelige læger"
            >
              {filtered.map((doc) => (
                <li key={doc.id}>
                  <DoctorCard doc={doc} onBook={openBooking} />
                </li>
              ))}
            </ul>
          </>
        )}
      </div>

      {/* ── Booking modal ─────────────────────────────────────────────────── */}
      {booking && (
        <BookingModal
          booking={booking}
          onClose={() => setBooking(null)}
          onSelectSlot={(slot) =>
            setBooking((prev) => prev ? { ...prev, slot } : null)
          }
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
}
