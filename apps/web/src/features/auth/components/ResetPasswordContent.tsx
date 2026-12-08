'use client';

import { useState, type JSX } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { apiFetch, ApiError } from '@/lib/api-client';
import { Link, useRouter } from '@/i18n/routing';
import { Button } from '@/components/ui/Button/Button';
import { InlineMessage } from '@/components/ui/InlineMessage/InlineMessage';
import { TextField } from '@/components/ui/TextField/TextField';
import { TEXT_LINK_CLASSES } from '@/components/ui/TextLink/textLinkClasses';
import { AuthShell } from '@/features/auth/components/AuthShell';
import { ResetPasswordForm, type FormValues } from '@/features/auth/lib/resetPasswordForm';

export function ResetPasswordContent(): JSX.Element {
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
      <AuthShell
        title={t('title')}
        footer={
          <Link href="/forgot-password" className={TEXT_LINK_CLASSES}>
            {t('backToSignIn')}
          </Link>
        }
      >
        <InlineMessage kind="error">{t('invalidToken')}</InlineMessage>
      </AuthShell>
    );
  }

  if (success) {
    return (
      <AuthShell
        title={t('successTitle')}
        subtitle={t('successSubtitle')}
        footer={
          <Link href="/login" className={TEXT_LINK_CLASSES}>
            {t('backToSignIn')}
          </Link>
        }
      />
    );
  }

  return (
    <AuthShell
      title={t('title')}
      subtitle={t('subtitle')}
      formError={serverError ?? undefined}
      footer={
        <Link href="/login" className={TEXT_LINK_CLASSES}>
          {t('backToSignIn')}
        </Link>
      }
    >
      <form className="grid gap-[16px]" onSubmit={handleSubmit(onSubmit)} noValidate>
        {/* Hidden token field — value comes from URL, registered for Zod validation */}
        <input type="hidden" {...register('token')} />

        <TextField
          id="password"
          type="password"
          autoComplete="new-password"
          label={t('password')}
          error={errors.password?.message}
          {...register('password')}
        />

        <TextField
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          label={t('confirmPassword')}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />

        <Button type="submit" variant="crimson" size="lg" fullWidth loading={isSubmitting}>
          {isSubmitting ? t('submitting') : t('submit')}
        </Button>
      </form>
    </AuthShell>
  );
}
