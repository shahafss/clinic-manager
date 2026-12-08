'use client';

import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslations } from 'next-intl';

import { auth } from '@clinic/shared';
import { apiFetch } from '@/lib/api-client';
import { Link } from '@/i18n/routing';
import { Button } from '@/components/ui/Button/Button';
import { TextField } from '@/components/ui/TextField/TextField';
import { TEXT_LINK_CLASSES } from '@/components/ui/TextLink/textLinkClasses';
import { AuthShell } from '@/features/auth/components/AuthShell';

type FormValues = auth.ForgotPasswordRequest;

export default function ForgotPasswordPage(): JSX.Element {
  const t = useTranslations('auth.forgotPassword');
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(auth.ForgotPasswordRequest),
  });

  async function onSubmit(values: FormValues): Promise<void> {
    // Always show the neutral success state regardless of the API response to
    // avoid leaking whether the address is registered (anti-enumeration).
    try {
      await apiFetch('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: values.email }),
      });
    } catch {
      // Intentionally swallowed — the success message is shown unconditionally.
    }
    setSubmitted(true);
  }

  const backLink = (
    <Link href="/login" className={TEXT_LINK_CLASSES}>
      {t('backToSignIn')}
    </Link>
  );

  if (submitted) {
    return (
      <AuthShell title={t('successTitle')} subtitle={t('successSubtitle')} footer={backLink} />
    );
  }

  return (
    <AuthShell title={t('title')} subtitle={t('subtitle')} footer={backLink}>
      <form className="grid gap-[16px]" onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          id="email"
          type="email"
          autoComplete="email"
          label={t('email')}
          error={errors.email?.message}
          {...register('email')}
        />

        <Button type="submit" variant="crimson" size="lg" fullWidth loading={isSubmitting}>
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>
    </AuthShell>
  );
}
