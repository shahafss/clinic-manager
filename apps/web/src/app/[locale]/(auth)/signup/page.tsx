'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import clsx from 'clsx';

import { auth } from '@repo/shared';
import { apiFetch, ApiError } from '@/lib/api-client';
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { translateSignupError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { useRouter } from '@/i18n/routing';

type FormValues = z.input<typeof auth.SignupRequest>;

const inputBase =
  'w-full py-2 px-3 border rounded-md text-base text-ink bg-surface transition-[border-color] duration-fast focus:outline-none focus:border-terra focus:shadow-focus';

export default function SignupPage(): JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const t = useTranslations();
  const [errorKey, setErrorKey] = useState<AuthErrorKey | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.SignupRequest),
    defaultValues: { timezone: 'UTC', locale: 'en-US' },
  });

  async function onSubmit(values: FormValues): Promise<void> {
    setErrorKey(null);
    try {
      await apiFetch<auth.AuthSuccess>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await queryClient.invalidateQueries({ queryKey: CURRENT_USER_QUERY_KEY });
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorKey(translateSignupError(err.status));
      }
    }
  }

  return (
    <div className="flex min-h-[calc(100dvh-var(--header-height)-1px)] items-center justify-center bg-canvas px-4 py-6">
      <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
        <h1 className="text-xl font-bold text-ink mb-1">{t('auth.signup.title')}</h1>
        <p className="text-sm text-ink-2 mb-6">{t('auth.signup.subtitle')}</p>

        <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)} noValidate>
          {errorKey && (
            <p className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-md text-sm text-[#b91c1c]">
              {t(errorKey)}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="organizationName">
              {t('auth.signup.organizationName')}
            </label>
            <input
              id="organizationName"
              type="text"
              autoComplete="organization"
              className={clsx(
                inputBase,
                errors.organizationName ? 'border-status-alert' : 'border-line',
              )}
              {...register('organizationName')}
            />
            {errors.organizationName && (
              <span className="text-sm text-status-alert">{errors.organizationName.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="fullName">
              {t('auth.signup.fullName')}
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              className={clsx(inputBase, errors.fullName ? 'border-status-alert' : 'border-line')}
              {...register('fullName')}
            />
            {errors.fullName && (
              <span className="text-sm text-status-alert">{errors.fullName.message}</span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="email">
              {t('auth.signup.email')}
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
              {t('auth.signup.password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={clsx(inputBase, errors.password ? 'border-status-alert' : 'border-line')}
              {...register('password')}
            />
            {errors.password && (
              <span className="text-sm text-status-alert">{errors.password.message}</span>
            )}
          </div>

          <input type="hidden" {...register('timezone')} />
          <input type="hidden" {...register('locale')} />

          <button
            type="submit"
            className="w-full py-3 px-4 bg-terra text-surface border-0 rounded-md text-base font-semibold cursor-pointer transition-[background-color] duration-fast hover:[&:not(:disabled)]:bg-terra-700 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSubmitting}
          >
            {isSubmitting ? t('auth.signup.submitting') : t('auth.signup.submit')}
          </button>
        </form>

        <div className="mt-5 text-center text-sm text-ink-2">
          {t('auth.signup.alreadyHaveAccount')}{' '}
          <Link href="/login" className="text-terra font-medium hover:underline">
            {t('auth.signup.signIn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
