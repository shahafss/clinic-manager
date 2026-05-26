'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '@/lib/api-client';
import { translateSignupError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { useRouter } from '@/i18n/routing';
import styles from '../auth.module.css';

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
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorKey(translateSignupError(err.status));
      }
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>{t('auth.signup.title')}</h1>
        <p className={styles.subheading}>{t('auth.signup.subtitle')}</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {errorKey && <p className={styles.globalError}>{t(errorKey)}</p>}

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="clinicName">
              {t('auth.signup.clinicName')}
            </label>
            <input
              id="clinicName"
              type="text"
              autoComplete="organization"
              className={clsx(styles.input, errors.clinicName && styles.inputError)}
              {...register('clinicName')}
            />
            {errors.clinicName && (
              <span className={styles.errorMessage}>{errors.clinicName.message}</span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="fullName">
              {t('auth.signup.fullName')}
            </label>
            <input
              id="fullName"
              type="text"
              autoComplete="name"
              className={clsx(styles.input, errors.fullName && styles.inputError)}
              {...register('fullName')}
            />
            {errors.fullName && (
              <span className={styles.errorMessage}>{errors.fullName.message}</span>
            )}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="email">
              {t('auth.signup.email')}
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={clsx(styles.input, errors.email && styles.inputError)}
              {...register('email')}
            />
            {errors.email && <span className={styles.errorMessage}>{errors.email.message}</span>}
          </div>

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="password">
              {t('auth.signup.password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              className={clsx(styles.input, errors.password && styles.inputError)}
              {...register('password')}
            />
            {errors.password && (
              <span className={styles.errorMessage}>{errors.password.message}</span>
            )}
          </div>

          <input type="hidden" {...register('timezone')} />
          <input type="hidden" {...register('locale')} />

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? t('auth.signup.submitting') : t('auth.signup.submit')}
          </button>
        </form>

        <div className={styles.footer}>
          {t('auth.signup.alreadyHaveAccount')}{' '}
          <Link href="/login" className={styles.link}>
            {t('auth.signup.signIn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
