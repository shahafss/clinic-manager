'use client';

import { Suspense, type JSX } from 'react';

import { ResetPasswordContent } from '@/features/auth/components/ResetPasswordContent';

// useSearchParams() must be wrapped in Suspense in Next.js App Router.
export default function ResetPasswordPage(): JSX.Element {
  return (
    <Suspense>
      <ResetPasswordContent />
    </Suspense>
  );
}
