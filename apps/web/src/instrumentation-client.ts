import * as Sentry from '@sentry/nextjs';

import {
  SENTRY_DATA_COLLECTION,
  scrubSentryBreadcrumb,
  scrubSentryEvent,
} from '@/lib/sentry/privacy';

// Client-side Sentry initialization — runs in the browser. Next.js loads this
// file (instrumentation-client) before hydration; Turbopack builds do not pick
// up the legacy sentry.client.config.ts.
// DSN is optional: when NEXT_PUBLIC_SENTRY_DSN is unset (dev/test), this is a no-op.
Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NEXT_PUBLIC_VERCEL_ENV ?? 'development',
  tracesSampleRate: 0.1,
  // Never send patient data — this is a medical app. See src/lib/sentry/privacy.ts.
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSend: scrubSentryEvent,
  beforeBreadcrumb: scrubSentryBreadcrumb,
});

// Lets Sentry trace App Router navigations.
export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
