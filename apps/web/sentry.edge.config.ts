import * as Sentry from '@sentry/nextjs';

// Edge runtime Sentry initialization — runs in Next.js Middleware on Vercel.
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.VERCEL_ENV ?? 'development',
  tracesSampleRate: 0.1,
});
