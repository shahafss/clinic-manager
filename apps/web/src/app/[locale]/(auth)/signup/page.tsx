'use client';

import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { z } from 'zod';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '@/lib/api-client';
import { CURRENT_USER_QUERY_KEY } from '@/features/auth/api/useCurrentUser';
import { translateSignupError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { Link, useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/Button/Button';
import { TextField } from '@/components/ui/TextField/TextField';
import { TEXT_LINK_CLASSES } from '@/components/ui/TextLink/textLinkClasses';
import { AuthShell } from '@/features/auth/components/AuthShell';

type FormValues = z.input<typeof auth.SignupRequest>;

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
    defaultValues: { timezone: 'Asia/Jerusalem', locale: 'he-IL' },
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
    <AuthShell
      title={t('auth.signup.title')}
      subtitle={t('auth.signup.subtitle')}
      formError={errorKey ? t(errorKey) : undefined}
      footer={
        <>
          {t('auth.signup.alreadyHaveAccount')}{' '}
          <Link href="/login" className={TEXT_LINK_CLASSES}>
            {t('auth.signup.signIn')}
          </Link>
        </>
      }
    >
      <form className="grid gap-[16px]" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          id="clinicName"
          type="text"
          autoComplete="organization"
          label={t('auth.signup.clinicName')}
          error={errors.clinicName?.message}
          {...register('clinicName')}
        />

        <TextField
          id="fullName"
          type="text"
          autoComplete="name"
          label={t('auth.signup.fullName')}
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={t('auth.signup.email')}
          error={errors.email?.message}
          {...register('email')}
        />

        <TextField
          id="password"
          type="password"
          autoComplete="new-password"
          label={t('auth.signup.password')}
          error={errors.password?.message}
          {...register('password')}
        />

        <input type="hidden" {...register('timezone')} />
        <input type="hidden" {...register('locale')} />

        <Button type="submit" variant="crimson" size="lg" fullWidth loading={isSubmitting}>
          {isSubmitting ? t('auth.signup.submitting') : t('auth.signup.submit')}
        </Button>
      </form>
    </AuthShell>
  );
}
