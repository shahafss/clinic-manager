'use client';

import { useEffect, type JSX } from 'react';
import * as Sentry from '@sentry/nextjs';

import { rubik } from '@/app/fonts';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// Hebrew first, English below (same words as `system.error.*`). This screen replaces the
// root layout, so it has no message provider and no locale: both languages are shown.
const TEXT = {
  he: {
    title: 'משהו השתבש',
    body: 'לא הצלחנו לטעון את הדף. הנתונים שלכם לא נפגעו.',
    retry: 'נסו שוב',
  },
  en: {
    title: 'Something went wrong',
    body: 'An unexpected error occurred. Your data is safe — please try again.',
    retry: 'Try again',
  },
} as const;

const FONT_FAMILY = 'var(--font-rubik, system-ui), system-ui, sans-serif';

// Last-resort boundary: it renders its own <html> and <body> because the root layout may not
// have loaded. This file alone uses inline styles and literal Plum & Crimson colour values
// (constitution Principle VII deviation, plan Complexity Tracking): it must stay readable when
// no stylesheet or font loads, so it cannot rely on Tailwind classes or `var(--pc-*)` tokens.
export default function GlobalError({ error, reset }: GlobalErrorProps): JSX.Element {
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);

  return (
    <html lang="he" dir="rtl" className={rubik.variable}>
      <body
        style={{
          margin: 0,
          padding: '24px 16px',
          fontFamily: FONT_FAMILY,
          background: '#f6f6f8',
          color: '#3b3640',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          boxSizing: 'border-box',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: '480px',
            background: '#ffffff',
            borderRadius: '8px',
            padding: '32px 24px',
            boxShadow: '0 1px 3px rgba(17, 24, 39, 0.12)',
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
          data-testid="global-error-boundary"
        >
          <h1 style={{ margin: '0 0 8px', fontSize: '24px', fontWeight: 700, color: '#3a2540' }}>
            {TEXT.he.title}
          </h1>
          <p style={{ margin: '0 0 20px', fontSize: '16px', lineHeight: 1.6 }}>{TEXT.he.body}</p>
          <div dir="ltr" lang="en" style={{ marginBottom: '24px' }}>
            <h2 style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 700, color: '#3a2540' }}>
              {TEXT.en.title}
            </h2>
            <p style={{ margin: 0, fontSize: '15px', lineHeight: 1.6 }}>{TEXT.en.body}</p>
          </div>
          <button
            type="button"
            onClick={reset}
            style={{
              background: '#0c7c88',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              padding: '0 20px',
              height: '44px',
              fontFamily: FONT_FAMILY,
              fontSize: '15px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            {TEXT.he.retry} / {TEXT.en.retry}
          </button>
        </div>
      </body>
    </html>
  );
}
