import { scrubErrorReportRequest, scrubUrlData } from '@clinic/utils/privacy';
import * as Sentry from '@sentry/nestjs';

import type { Breadcrumb, Event, NodeOptions } from '@sentry/nestjs';

type SentryDataCollection = NonNullable<NodeOptions['dataCollection']>;

/**
 * What the Sentry SDK may collect. This API serves a medical app, so patient data must never
 * reach Sentry. Setting `dataCollection` at all replaces the SDK's privacy-first
 * `sendDefaultPii: false` defaults with "collect everything", so every category is set here
 * explicitly. Same policy as the web app (`apps/web/src/lib/sentry/privacy.ts`).
 */
const SENTRY_DATA_COLLECTION: SentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { allow: ['user-agent', 'content-type', 'accept-language'] },
    response: { allow: ['content-type'] },
  },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  databaseQueryData: false,
  stackFrameVariables: false,
  frameContextLines: 5,
};

/**
 * `beforeSend` / `beforeSendTransaction` hook: the last line of defence for request data the
 * SDK attached itself. Keeps only the URL without its query string, the method and
 * allow-listed headers.
 */
function scrubSentryEvent<T extends Event>(event: T): T {
  if (event.request) {
    event.request = scrubErrorReportRequest(event.request);
  }
  return event;
}

/**
 * `beforeBreadcrumb` hook. Console breadcrumbs are dropped because server console output can
 * hold anything. Outgoing-request breadcrumbs lose their query strings: signed storage URLs
 * carry credentials there.
 */
function scrubSentryBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb | null {
  if (breadcrumb.category === 'console') {
    return null;
  }
  if (breadcrumb.data) {
    breadcrumb.data = scrubUrlData(breadcrumb.data);
  }
  return breadcrumb;
}

// Imported first by main.ts: Sentry must initialise before any other module loads so its
// instrumentation can wrap them. Guarded by DSN presence so local/test runs are unaffected.
if (process.env.SENTRY_DSN) {
  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV ?? 'development',
    tracesSampleRate: 0.1,
    dataCollection: SENTRY_DATA_COLLECTION,
    beforeSend: scrubSentryEvent,
    beforeSendTransaction: scrubSentryEvent,
    beforeBreadcrumb: scrubSentryBreadcrumb,
  });
}
