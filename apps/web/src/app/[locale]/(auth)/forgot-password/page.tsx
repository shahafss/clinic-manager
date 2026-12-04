'use client';

import Link from 'next/link';
import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch } from '@/lib/api-client';

type FormValues = auth.ForgotPasswordRequest;

const inputBase =
  'w-full py-2 px-3 border rounded-md text-base text-ink bg-surface transition-[border-color] duration-fast focus:outline-none focus:border-terra focus:shadow-focus';

export default function ForgotPasswordPage(): JSX.Element {
  const t = useTranslations('auth.forgotPassword');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.ForgotPasswordRequest),
  });

  async function onSubmit(values: FormValues): Promise<void> {
    // Always show the neutral success state regardless of the API response to
    // avoid leaking whether the address is registered (anti-enumeration).
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: values.email }),
      });
    } catch {
      // Intentionally swallowed — the success message is shown unconditionally.
    }
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
          <h1 className="text-xl font-bold text-ink mb-1">{t('successTitle')}</h1>
          <p className="text-sm text-ink-2 mb-6">{t('successSubtitle')}</p>
          <div className="mt-5 text-center text-sm text-ink-2">
            <Link href="/login" className="text-terra font-medium hover:underline">
              {t('backToSignIn')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas">
      <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
        <h1 className="text-xl font-bold text-ink mb-1">{t('title')}</h1>
        <p className="text-sm text-ink-2 mb-6">{t('subtitle')}</p>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="email">
              {t('email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={clsx(inputBase, errors.email ? 'border-status-alert' : 'border-line')}
              {...register('email')}
            />
            {errors.email && (
              <span className="text-sm text-status-alert">{errors.email.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-terra text-surface border-0 rounded-md text-base font-semibold cursor-pointer transition-[background-color] duration-fast hover:[&:not(:disabled)]:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? t('submitting') : t('submit')}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-ink-2">
          <Link href="/login" className="text-terra font-medium hover:underline">
            {t('backToSignIn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
