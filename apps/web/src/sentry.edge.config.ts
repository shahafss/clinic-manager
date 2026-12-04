import * as Sentry from '@sentry/nextjs';

import {
  SENTRY_DATA_COLLECTION,
  scrubSentryBreadcrumb,
  scrubSentryEvent,
} from '@/lib/sentry/privacy';

// Edge-runtime Sentry initialization. Loaded by `register()` in src/instrumentation.ts for
// any route that opts into `runtime = 'edge'` (the Next 16 proxy runs on Node.js instead).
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
