import { stripUrlQuery } from '@clinic/utils/privacy';

/**
 * Shared pino-http configuration for LoggerModule.forRoot().
 * Extracted here so the redact paths can be asserted in unit tests
 * without spinning up the full NestJS application.
 */
export const PINO_REDACT_CONFIG: { paths: string[]; censor: string } = {
  paths: [
    'req.headers.authorization',
    'req.headers.cookie',
    // Same-origin calls through the web proxy send the page URL, query string included.
    'req.headers.referer',
    'res.headers["set-cookie"]',
    '*.password',
    '*.accessToken',
    '*.refreshToken',
  ],
  censor: '[REDACTED]',
};

/** The fields of pino-http's serialized request that `serializeLoggedRequest` replaces. */
interface LoggedRequest {
  url?: string;
  query?: unknown;
}

/**
 * pino-http `req` serializer, applied on top of pino's default one: logs the path without its
 * query string and drops the parsed query. Patient search sends patient names in `?q=`.
 */
export function serializeLoggedRequest<T extends LoggedRequest>(req: T): Omit<T, 'query'> {
  const { query: _query, ...rest } = req;
  return typeof rest.url === 'string' ? { ...rest, url: stripUrlQuery(rest.url) } : rest;
}
