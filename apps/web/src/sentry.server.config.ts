import * as Sentry from '@sentry/nextjs';

import {
  SENTRY_DATA_COLLECTION,
  scrubSentryBreadcrumb,
  scrubSentryEvent,
} from '@/lib/sentry/privacy';

// Server-side Sentry initialization for the Node.js runtime (server components, route
// handlers, proxy). Loaded by `register()` in src/instrumentation.ts.
// DSN is optional: when SENTRY_DSN is unset (dev/test), this is a no-op.
Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.VERCEL_ENV ?? 'development',
  tracesSampleRate: 0.1,
  // Never send patient data — this is a medical app. See src/lib/sentry/privacy.ts.
  dataCollection: SENTRY_DATA_COLLECTION,
  beforeSend: scrubSentryEvent,
  beforeBreadcrumb: scrubSentryBreadcrumb,
});
