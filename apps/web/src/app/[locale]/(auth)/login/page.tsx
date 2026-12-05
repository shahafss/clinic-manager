'use client';

import Link from 'next/link';
import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { resolveNextPath } from '@clinic/utils/navigation';
import { apiFetch, ApiError } from '@/lib/api-client';
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { translateLoginError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { GoogleIcon } from '@/features/auth/components/GoogleIcon';
import { useRouter } from '@/i18n/routing';
import { HOME_PATH } from '@/lib/routes';

type FormValues = auth.LoginRequest;

const inputBase =
  'w-full py-2 px-3 border rounded-md text-base text-ink bg-surface transition-[border-color] duration-fast focus:outline-none focus:border-terra focus:shadow-focus';

export default function LoginPage(): JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations();
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.LoginRequest),
  });

  async function onSubmit(values: FormValues): Promise<void> {
    setErrorKey(null);
    try {
      await apiFetch<auth.AuthSuccess>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      // Return to the page the auth guard or an expired session sent the user away from.
      const next = new URLSearchParams(window.location.search).get('next');
      router.push(resolveNextPath(next, HOME_PATH));
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorKey(translateLoginError(err.status));
      }
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-var(--header-height)-1px)] items-center justify-center bg-canvas px-4 py-6">
      <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
        <h1 className="text-xl font-bold text-ink mb-1">{t('auth.login.title')}</h1>
        <p className="text-sm text-ink-2 mb-6">{t('auth.login.subtitle')}</p>

        {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Google OAuth needs a full-page navigation to the API route (a real browser redirect), not client-side routing */}
        <a
          href="/api/auth/google"
          className="flex items-center justify-center gap-3 w-full py-2.5 px-4 bg-surface border border-line-2 rounded-md text-sm font-medium text-ink shadow-sm hover:bg-surface-2 hover:border-ink-3 transition-colors duration-fast"
        >
          <GoogleIcon className="h-5 w-5 flex-shrink-0" />
          {t('auth.login.continueWithGoogle')}
        </a>

        <div className="flex items-center gap-3 my-5">
          <div className="flex-1 h-px bg-line" />
          <span className="text-xs text-ink-2 uppercase tracking-wide">{t('auth.login.or')}</span>
          <div className="flex-1 h-px bg-line" />
        </div>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          {errorKey && (
            <p className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-md text-sm text-[#b91c1c]">
              {t(errorKey)}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="email">
              {t('auth.login.email')}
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

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="password">
              {t('auth.login.password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={clsx(inputBase, errors.password ? 'border-status-alert' : 'border-line')}
              {...register('password')}
            />
            {errors.password && (
              <span className="text-sm text-status-alert">{errors.password.message}</span>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 px-4 bg-terra text-surface border-0 rounded-md text-base font-semibold cursor-pointer transition-[background-color] duration-fast hover:[&:not(:disabled)]:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-ink-2">
          <Link href="/forgot-password" className="text-terra font-medium hover:underline">
            {t('auth.login.forgotPassword')}
          </Link>
          &nbsp;·&nbsp;
          <Link href="/signup" className="text-terra font-medium hover:underline">
            {t('auth.login.createAccount')}
          </Link>
        </div>
      </div>
    </div>
  );
}
