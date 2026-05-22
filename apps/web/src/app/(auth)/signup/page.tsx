'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '../../../lib/api-client';
import styles from '../auth.module.css';

// Use the input type (pre-defaults) so the resolver generic matches
type FormValues = z.input<typeof auth.SignupRequest>;

export default function SignupPage(): JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.SignupRequest),
    defaultValues: { timezone: 'Asia/Jerusalem', locale: 'he-IL' },
  });

  async function onSubmit(values: FormValues): Promise<void> {
    setGlobalError(null);
    try {
      await apiFetch<auth.AuthSuccess>('/auth/signup', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      // Invalidate the cached user query so useCurrentUser refetches the new
      // session immediately — SiteHeader (a Client Component driven by React
      // Query) flips from "Sign in" to the avatar with no server round-trip.
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      router.push('/dashboard');
    } catch (err) {
      if (err instanceof ApiError) {
        const body = err.body as { message?: string };
        const msg =
          err.status === 409
            ? 'An account with this email already exists.'
            : (body?.message ?? 'Something went wrong. Please try again.');
        setGlobalError(msg);
      }
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Create your clinic</h1>
        <p className={styles.subheading}>Set up your account in under a minute</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {globalError && <p className={styles.globalError}>{globalError}</p>}

          <div className={styles.fieldGroup}>
            <label className={styles.label} htmlFor="clinicName">
              Clinic name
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
              Your full name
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
              Email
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
              Password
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
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className={styles.footer}>
          Already have an account?{' '}
          <Link href="/login" className={styles.link}>
            Sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
