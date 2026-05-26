'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';
import { z } from 'zod';
import clsx from 'clsx';

import styles from '../auth.module.css';

const ForgotPasswordForm = z.object({
  email: z.string().email('Invalid email').max(254).toLowerCase(),
});
type FormValues = z.infer<typeof ForgotPasswordForm>;

export default function ForgotPasswordPage(): JSX.Element {
  const t = useTranslations('auth.forgotPassword');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(ForgotPasswordForm),
  });

  async function onSubmit(_values: FormValues): Promise<void> {
    // Password reset is post-MVP — accepts email and shows confirmation to
    // avoid leaking whether the address is registered.
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.heading}>{t('successTitle')}</h1>
          <p className={styles.subheading}>{t('successSubtitle')}</p>
          <div className={styles.footer}>
            <Link href="/login" className={styles.link}>
              {t('backToSignIn')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>{t('title')}</h1>
        <p className={styles.subheading}>{t('subtitle')}</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="email">
              {t('email')}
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

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? t('submitting') : t('submit')}
          </button>
        </form>

        <div className={styles.footer}>
          <Link href="/login" className={styles.link}>
            {t('backToSignIn')}
          </Link>
        </div>
      </div>
    </div>
  );
}
