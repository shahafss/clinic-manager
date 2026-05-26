'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '@/lib/api-client';
import { translateLoginError, type AuthErrorKey } from '@/features/auth/lib/translateAuthError';
import { useRouter } from '@/i18n/routing';
import styles from '../auth.module.css';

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
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorKey(translateLoginError(err.status));
      }
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>{t('auth.login.title')}</h1>
        <p className={styles.subheading}>{t('auth.login.subtitle')}</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {errorKey && <p className={styles.globalError}>{t(errorKey)}</p>}

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="email">
              {t('auth.login.email')}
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
              {t('auth.login.password')}
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={clsx(styles.input, errors.password && styles.inputError)}
              {...register('password')}
            />
            {errors.password && (
              <span className={styles.errorMessage}>{errors.password.message}</span>
            )}
          </div>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? t('auth.login.submitting') : t('auth.login.submit')}
          </button>
        </form>

        <div className={styles.footer}>
          <Link href="/forgot-password" className={styles.link}>
            {t('auth.login.forgotPassword')}
          </Link>
          &nbsp;·&nbsp;
          <Link href="/signup" className={styles.link}>
            {t('auth.login.createAccount')}
          </Link>
        </div>
      </div>
    </div>
  );
}
