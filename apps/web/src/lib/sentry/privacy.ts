import type * as Sentry from '@sentry/nextjs';
import type { Breadcrumb, ErrorEvent } from '@sentry/nextjs';

import { stripUrlQuery } from '@clinic/utils/privacy';

type SentryInitOptions = NonNullable<Parameters<typeof Sentry.init>[0]>;
type SentryDataCollection = NonNullable<SentryInitOptions['dataCollection']>;

/** The only request headers Sentry may keep. Never cookies, auth or referer (it carries URLs). */
const ALLOWED_REQUEST_HEADERS: readonly string[] = [
  'user-agent',
  'content-type',
  'accept-language',
];

/** Breadcrumb `data` keys that hold URLs: fetch/xhr `url`, navigation `from`/`to`. */
const BREADCRUMB_URL_KEYS: readonly string[] = ['url', 'from', 'to'];

/**
 * What the Sentry SDK may collect in the browser, Node and edge runtimes. This is a medical
 * app, so patient data must never reach Sentry. Setting `dataCollection` at all replaces the
 * SDK's privacy-first `sendDefaultPii: false` defaults with "collect everything", so every
 * category is set here explicitly.
 */
export const SENTRY_DATA_COLLECTION: SentryDataCollection = {
  userInfo: false,
  cookies: false,
  httpHeaders: {
    request: { allow: [...ALLOWED_REQUEST_HEADERS] },
    response: { allow: ['content-type'] },
  },
  httpBodies: [],
  urlQueryParams: false,
  graphQL: { document: false, variables: false },
  genAI: { inputs: false, outputs: false },
  mcp: { inputs: false, outputs: false },
  databaseQueryData: false,
  queues: false,
  stackFrameVariables: false,
  frameContextLines: 5,
};

/**
 * `beforeSend` hook: the last line of defence for request data the SDK or Next.js attached
 * itself. Drops bodies, cookies and query strings, and keeps only allow-listed headers.
 */
export function scrubSentryEvent(event: ErrorEvent): ErrorEvent {
  const { request } = event;
  if (request) {
    delete request.data;
    delete request.cookies;
    delete request.query_string;
    if (request.url) {
      request.url = stripUrlQuery(request.url);
    }
    if (request.headers) {
      request.headers = Object.fromEntries(
        Object.entries(request.headers).filter(([name]) =>
          ALLOWED_REQUEST_HEADERS.includes(name.toLowerCase()),
        ),
      );
    }
  }
  return event;
}

/**
 * `beforeBreadcrumb` hook: strips query strings from recorded URLs. Patient search puts names
 * in `?q=` and password reset puts its token in `?token=`, and the SDK's fetch, xhr and
 * navigation breadcrumbs record full URLs.
 */
export function scrubSentryBreadcrumb(breadcrumb: Breadcrumb): Breadcrumb {
  const { data } = breadcrumb;
  if (data) {
    for (const key of BREADCRUMB_URL_KEYS) {
      const value: unknown = data[key];
      if (typeof value === 'string') {
        data[key] = stripUrlQuery(value);
      }
    }
  }
  return breadcrumb;
}
