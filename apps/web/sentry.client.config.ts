import * as Sentry from '@sentry/nextjs';

// Client-side Sentry initialization — runs in the browser.
// DSN is optional: when NEXT_PUBLIC_SENTRY_DSN is unset (dev/test), this is a no-op.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? 'development',
  tracesSampleRate: 0.1,
  // Never send user input or form data — this is a medical app.
  beforeSend: (event) => {
    if (event.request) {
      delete event.request.data;
      delete event.request.cookies;
    }
    return event;
  },
});
