'use client';

import Link from 'next/link';
import { Suspense, useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '@/lib/api-client';
import { useRouter } from '@/i18n/routing';

// Extend the shared schema with a client-side confirmPassword match rule.
const ResetPasswordForm = auth.ResetPasswordRequest.and(
  z.object({ confirmPassword: z.string().min(1) }),
).superRefine((data, ctx) => {
  if (data.password !== data.confirmPassword) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ['confirmPassword'],
      message: 'Passwords do not match',
    });
  }
});
type FormValues = z.infer<typeof ResetPasswordForm>;

const inputBase =
  'w-full py-2 px-3 border rounded-md text-base text-ink bg-surface transition-[border-color] duration-fast focus:outline-none focus:border-terra focus:shadow-focus';

function ResetPasswordContent(): JSX.Element {
  const router = useRouter();
  const t = useTranslations('auth.resetPassword');
  const searchParams = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [success, setSuccess] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(ResetPasswordForm),
    defaultValues: { token },
  });

  async function onSubmit(values: FormValues): Promise<void> {
    setServerError(null);
    try {
      await apiFetch('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token: values.token, password: values.password }),
      });
      setSuccess(true);
      // Redirect to login after a brief moment so the user sees the success message.
      setTimeout(() => router.push('/login'), 2000);
    } catch (err) {
      if (err instanceof ApiError && err.status === 400) {
        setServerError(t('invalidToken'));
      } else {
        setServerError(t('errors.generic'));
      }
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
          <p className="text-sm text-status-alert mb-4">{t('invalidToken')}</p>
          <Link href="/forgot-password" className="text-terra text-sm font-medium hover:underline">
            {t('backToSignIn')}
          </Link>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <div className="w-full max-w-[26rem] bg-surface border border-line rounded-lg py-8 px-6 shadow-md">
          <h1 className="text-xl font-bold text-ink mb-1">{t('successTitle')}</h1>
          <p className="text-sm text-ink-2 mb-6">{t('successSubtitle')}</p>
          <div className="text-center text-sm text-ink-2">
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
          {/* Hidden token field — value comes from URL, registered for Zod validation */}
          <input type="hidden" {...register('token')} />

          {serverError && (
            <p className="p-3 bg-[#fef2f2] border border-[#fecaca] rounded-md text-sm text-[#b91c1c]">
              {serverError}
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="password">
              {t('password')}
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

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-ink" htmlFor="confirmPassword">
              {t('confirmPassword')}
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              className={clsx(
                inputBase,
                errors.confirmPassword ? 'border-status-alert' : 'border-line',
              )}
              {...register('confirmPassword')}
            />
            {errors.confirmPassword && (
              <span className="text-sm text-status-alert">{errors.confirmPassword.message}</span>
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

// useSearchParams() must be wrapped in Suspense in Next.js App Router.
export default function ResetPasswordPage(): JSX.Element {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
