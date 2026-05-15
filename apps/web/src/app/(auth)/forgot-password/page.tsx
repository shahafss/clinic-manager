'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import clsx from 'clsx';

import styles from '../auth.module.css';

const ForgotPasswordForm = z.object({
  email: z.string().email('Invalid email').max(254).toLowerCase(),
});
type FormValues = z.infer<typeof ForgotPasswordForm>;

export default function ForgotPasswordPage(): JSX.Element {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(ForgotPasswordForm),
  });

  async function onSubmit(_values: FormValues): Promise<void> {
    // Password reset email is a post-MVP feature (no endpoint yet).
    // The form accepts the email and shows a confirmation to avoid
    // leaking whether the address is registered.
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <div className={styles.page}>
        <div className={styles.card}>
          <h1 className={styles.heading}>Check your email</h1>
          <p className={styles.subheading}>
            If an account exists for that address, we sent a reset link.
          </p>
          <div className={styles.footer}>
            <Link href="/login" className={styles.link}>
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Reset password</h1>
        <p className={styles.subheading}>Enter your email and we&apos;ll send a reset link.</p>

        <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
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

          <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
            {isSubmitting ? 'Sending…' : 'Send reset link'}
          </button>
        </form>

        <div className={styles.footer}>
          <Link href="/login" className={styles.link}>
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
