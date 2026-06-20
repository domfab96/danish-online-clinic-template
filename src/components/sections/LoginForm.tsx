'use client';

/**
 * src/components/sections/LoginForm.tsx
 * ─────────────────────────────────────────────────────────────────────────────
 * Client Component — full login form with:
 *   • MitID primary button (mock flow)
 *   • Email + password via NextAuth CredentialsProvider
 *   • react-hook-form + zod validation
 *   • Error handling from NextAuth URL params
 *   • GDPR notice
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import {
  Eye,
  EyeOff,
  LogIn,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/* ─── Validation schema ──────────────────────────────────────────────────── */

const loginSchema = z.object({
  email:      z.string().email('Ugyldig e-mailadresse'),
  password:   z.string().min(6, 'Adgangskode skal være mindst 6 tegn'),
  rememberMe: z.boolean().optional(),
});

type LoginFields = z.infer<typeof loginSchema>;

/* ─── NextAuth error map ─────────────────────────────────────────────────── */

const AUTH_ERRORS: Record<string, string> = {
  CredentialsSignin: 'Forkert e-mail eller adgangskode. Prøv igen.',
  OAuthAccountNotLinked:
    'Kontoen er allerede knyttet til et andet login. Brug dit originale login.',
  SessionRequired: 'Du skal logge ind for at fortsætte.',
  default: 'Der opstod en fejl. Prøv igen.',
};

/* ─── Component ──────────────────────────────────────────────────────────── */

export default function LoginForm() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl  = searchParams.get('callbackUrl') ?? '/dashboard';

  /* Error from NextAuth redirect */
  const urlError = searchParams.get('error');

  const [showPassword, setShowPassword] = useState(false);
  const [mitIdLoading, setMitIdLoading] = useState(false);
  const [serverError,  setServerError]  = useState<string | null>(
    urlError ? (AUTH_ERRORS[urlError] ?? AUTH_ERRORS.default) : null,
  );

  /* Form */
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFields>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '', rememberMe: false },
  });

  /* ── Credentials submit ── */
  const onSubmit = async (data: LoginFields) => {
    setServerError(null);
    const result = await signIn('credentials', {
      redirect:  false,
      email:     data.email,
      password:  data.password,
      callbackUrl,
    });

    if (result?.error) {
      setServerError(AUTH_ERRORS[result.error] ?? AUTH_ERRORS.default);
    } else if (result?.ok) {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  /* ── MitID mock login ── */
  const handleMitID = async () => {
    setMitIdLoading(true);
    setServerError(null);
    /*
     * In production: call signIn('mitid') which opens the real OAuth flow.
     * Here we use a mock token that the CredentialsProvider accepts.
     */
    const result = await signIn('mitid', {
      redirect:   false,
      mitidToken: 'mock-mitid-token',
      callbackUrl,
    });

    setMitIdLoading(false);

    if (result?.error) {
      setServerError('MitID login mislykkedes. Prøv igen.');
    } else if (result?.ok) {
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const isLoading = isSubmitting || mitIdLoading;

  return (
    <div className="w-full max-w-sm">

      {/* ── Error banner ───────────────────────────────────────────────── */}
      {serverError && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-5 flex items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-red-200"
        >
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>{serverError}</p>
        </div>
      )}

      {/* ── MitID primary button ───────────────────────────────────────── */}
      <button
        type="button"
        onClick={handleMitID}
        disabled={isLoading}
        className={cn(
          'relative w-full overflow-hidden rounded-xl px-5 py-3.5',
          'bg-[#003A6E] text-white font-semibold text-sm',
          'flex items-center justify-center gap-3',
          'transition-all duration-200 hover:bg-[#002b52] active:scale-[0.98]',
          'shadow-soft-md hover:shadow-soft-lg',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#003A6E]',
          'disabled:opacity-60 disabled:pointer-events-none',
        )}
        aria-label="Log ind med MitID — Danmarks sikre digitale ID"
        aria-busy={mitIdLoading}
      >
        {/* MitID wordmark badge */}
        <span
          className="flex items-center justify-center rounded bg-white px-2 py-0.5 font-black text-[#003A6E] text-xs tracking-tight"
          aria-hidden="true"
        >
          Mit<span className="text-[#0070C0]">ID</span>
        </span>

        {mitIdLoading ? (
          <span className="flex items-center gap-2">
            <Loader2 size={15} className="animate-spin" aria-hidden="true" />
            Opretter forbindelse...
          </span>
        ) : (
          <span>Log ind med MitID</span>
        )}

        <ArrowRight size={15} className="ml-auto opacity-70" aria-hidden="true" />
      </button>

      <p className="mt-2 text-center text-xs text-slate-400">
        Danmarks sikre digitale ID · Godkendt af Digitaliseringsstyrelsen
      </p>

      {/* ── Divider ────────────────────────────────────────────────────── */}
      <div
        className="relative my-6 flex items-center gap-3"
        role="separator"
        aria-label="Eller log ind med e-mail"
      >
        <div className="flex-1 border-t border-border" />
        <span className="text-xs text-slate-400 font-medium">eller med e-mail</span>
        <div className="flex-1 border-t border-border" />
      </div>

      {/* ── Email / password form ──────────────────────────────────────── */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        aria-label="Log ind med e-mail og adgangskode"
      >
        {/* Email */}
        <div className="mb-4">
          <label htmlFor="email" className="form-label">
            E-mailadresse
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="din@email.dk"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? 'email-error' : undefined}
            {...register('email')}
            className={cn(
              'form-input',
              errors.email && 'border-red-400 focus:ring-red-400',
            )}
          />
          {errors.email && (
            <p id="email-error" role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="mb-4">
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="form-label mb-0">
              Adgangskode
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-medium text-nordic-600 hover:text-nordic-700 transition-colors"
            >
              Glemt adgangskode?
            </Link>
          </div>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="••••••••"
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? 'password-error' : undefined}
              {...register('password')}
              className={cn(
                'form-input pr-11',
                errors.password && 'border-red-400 focus:ring-red-400',
              )}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? 'Skjul adgangskode' : 'Vis adgangskode'}
            >
              {showPassword
                ? <EyeOff size={16} aria-hidden="true" />
                : <Eye    size={16} aria-hidden="true" />
              }
            </button>
          </div>
          {errors.password && (
            <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-600">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Remember me */}
        <div className="mb-5 flex items-center gap-2">
          <input
            id="rememberMe"
            type="checkbox"
            {...register('rememberMe')}
            className="h-4 w-4 rounded border-border text-nordic-700 focus:ring-nordic-600 focus:ring-offset-0"
          />
          <label htmlFor="rememberMe" className="text-sm text-slate-600 cursor-pointer select-none">
            Husk mig på denne enhed
          </label>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary w-full justify-center py-3"
          aria-busy={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Loader2 size={15} className="animate-spin" aria-hidden="true" />
              Logger ind...
            </>
          ) : (
            <>
              <LogIn size={15} aria-hidden="true" />
              Log ind sikkert
            </>
          )}
        </button>
      </form>

      {/* ── Demo hint ──────────────────────────────────────────────────── */}
      <div className="mt-4 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
        <strong className="text-slate-700">Demo:</strong>{' '}
        test@sundhed.dk <span aria-hidden="true">/</span> password
      </div>

      {/* ── Register link ──────────────────────────────────────────────── */}
      <p className="mt-5 text-center text-sm text-slate-500">
        Har du ikke en konto?{' '}
        <Link
          href="/register"
          className="font-medium text-nordic-600 hover:text-nordic-700 transition-colors"
        >
          Registrer dig gratis
        </Link>
      </p>

      {/* ── GDPR notice ────────────────────────────────────────────────── */}
      <div
        className="mt-6 flex items-start gap-2 rounded-xl bg-sage-50 px-4 py-3 text-xs leading-relaxed text-sage-700 ring-1 ring-sage-100"
        role="note"
      >
        <ShieldCheck size={14} className="mt-0.5 shrink-0 text-sage-500" aria-hidden="true" />
        <p>
          Dine sundhedsdata beskyttes i henhold til{' '}
          <strong>GDPR art. 9</strong> og den danske Sundhedslov.
          To-faktor-godkendelse er aktiveret.{' '}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-sage-800">
            Privatlivspolitik
          </Link>
        </p>
      </div>
    </div>
  );
}
