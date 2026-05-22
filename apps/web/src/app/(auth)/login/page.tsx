'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';

import { auth } from '@clinic/shared';
import { apiFetch, ApiError } from '../../../lib/api-client';
import styles from '../auth.module.css';

type FormValues = auth.LoginRequest;

export default function LoginPage(): JSX.Element {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [globalError, setGlobalError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.LoginRequest),
  });

  async function onSubmit(values: FormValues): Promise<void> {
    setGlobalError(null);
    try {
      await apiFetch<auth.AuthSuccess>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      // Invalidate the user query so useCurrentUser refetches the new session
      // immediately, flipping SiteHeader from "Sign in" to Avatar without a
      // hard refresh. router.refresh() busts the App Router layout cache for
      // the same reason we call it on sign-out.
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        const msg =
          err.status === 401
            ? 'Invalid email or password'
            : 'Something went wrong. Please try again.';
        setGlobalError(msg);
      }
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Welcome back</h1>
        <p className={styles.subheading}>Sign in to your clinic account</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
          {globalError && <p className={styles.globalError}>{globalError}</p>}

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
              autoComplete="current-password"
              className={clsx(styles.input, errors.password && styles.inputError)}
              {...register('password')}
            />
            {errors.password && (
              <span className={styles.errorMessage}>{errors.password.message}</span>
            )}
          </div>

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className={styles.footer}>
          <Link href="/forgot-password" className={styles.link}>
            Forgot password?
          </Link>
          &nbsp;·&nbsp;
          <Link href="/signup" className={styles.link}>
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
