import * as Sentry from '@sentry/nextjs';

// Server-side Sentry initialization — runs in the Node.js runtime on Vercel.
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.VERCEL_ENV ?? 'development',
  tracesSampleRate: 0.1,
  beforeSend: (event) => {
    if (event.request) {
      delete event.request.data;
      delete event.request.cookies;
    }
    return event;
  },
});
