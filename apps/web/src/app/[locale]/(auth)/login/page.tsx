'use client';

import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';

import { auth } from '@clinic/shared';
import { resolveNextPath } from '@clinic/utils/navigation';
import { apiFetch, ApiError } from '@/lib/api-client';
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { translateLoginError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { GoogleIcon } from '@/features/auth/components/GoogleIcon';
import { Link, useRouter } from '@/i18n/routing';
import { HOME_PATH } from '@/lib/routes';
import { Button } from '@/components/ui/Button/Button';
import { TextField } from '@/components/ui/TextField/TextField';
import { TEXT_LINK_CLASSES } from '@/components/ui/TextLink/textLinkClasses';
import { AuthShell } from '@/features/auth/components/AuthShell';

type FormValues = auth.LoginRequest;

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
    <AuthShell
      title={t('auth.login.title')}
      subtitle={t('auth.login.subtitle')}
      formError={errorKey ? t(errorKey) : undefined}
      footer={
        <>
          <Link href="/forgot-password" className={TEXT_LINK_CLASSES}>
            {t('auth.login.forgotPassword')}
          </Link>
          &nbsp;·&nbsp;
          <Link href="/signup" className={TEXT_LINK_CLASSES}>
            {t('auth.login.createAccount')}
          </Link>
        </>
      }
    >
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- Google OAuth needs a full-page navigation to the API route (a real browser redirect), not client-side routing */}
      <a
        href="/api/auth/google"
        className="flex h-[44px] items-center justify-center gap-[10px] rounded-pc-md bg-white font-pc text-[14.5px] font-medium text-pc-plum no-underline shadow-[inset_0_0_0_1px_var(--pc-field)] transition-colors duration-150 ease-pc hover:bg-pc-fill active:bg-pc-fill-2 motion-reduce:transition-none"
      >
        <GoogleIcon className="h-[18px] w-[18px] shrink-0" />
        {t('auth.login.continueWithGoogle')}
      </a>

      <div className="flex items-center gap-[12px] text-[13px] text-pc-quiet">
        <div className="h-px flex-1 bg-pc-hair" />
        <span>{t('auth.login.or')}</span>
        <div className="h-px flex-1 bg-pc-hair" />
      </div>

      <form className="grid gap-[16px]" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={t('auth.login.email')}
          error={errors.email?.message}
          {...register('email')}
        />

        <TextField
          id="password"
          type="password"
          autoComplete="current-password"
          label={t('auth.login.password')}
          error={errors.password?.message}
          {...register('password')}
        />

        <Button type="submit" variant="crimson" size="lg" fullWidth loading={isSubmitting}>
          {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
        </Button>
      </form>
    </AuthShell>
  );
}
