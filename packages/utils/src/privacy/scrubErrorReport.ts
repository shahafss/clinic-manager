import { stripUrlQuery } from './stripUrlQuery';

/**
 * The only request headers an error report may keep. Never cookies, `authorization` or
 * `referer` (it carries URLs, query strings included).
 */
export const ERROR_REPORT_ALLOWED_HEADERS: readonly string[] = [
  'user-agent',
  'content-type',
  'accept-language',
];

/** Keys that hold a full URL: breadcrumb `url`/`from`/`to` and OpenTelemetry URL attributes. */
const URL_KEYS: readonly string[] = ['url', 'from', 'to', 'url.full', 'http.url', 'http.target'];

/** Keys that hold a URL's query string or fragment on its own. */
const URL_PART_KEYS: readonly string[] = [
  'http.query',
  'http.fragment',
  'url.query',
  'url.fragment',
];

/** The request fields an error report may keep. */
export interface ErrorReportRequest {
  url?: string;
  method?: string;
  headers?: Record<string, string>;
}

/** Keeps only the headers in `ERROR_REPORT_ALLOWED_HEADERS`, matching names case-insensitively. */
export function pickAllowedHeaders(
  headers: Readonly<Record<string, string>>,
): Record<string, string> {
  return Object.fromEntries(
    Object.entries(headers).filter(([name]) =>
      ERROR_REPORT_ALLOWED_HEADERS.includes(name.toLowerCase()),
    ),
  );
}

/**
 * Returns the parts of a request an error report may carry: the URL without its query string
 * or fragment, the method, and allow-listed headers. Everything else (body, cookies, query
 * string, env) is dropped, so a field added to the request later is dropped by default.
 */
export function scrubErrorReportRequest(request: Readonly<ErrorReportRequest>): ErrorReportRequest {
  return {
    ...(request.url !== undefined && { url: stripUrlQuery(request.url) }),
    ...(request.method !== undefined && { method: request.method }),
    ...(request.headers !== undefined && { headers: pickAllowedHeaders(request.headers) }),
  };
}

/**
 * Returns a copy of breadcrumb or span data with query strings and fragments removed: URL
 * values lose theirs, and keys that hold only a query string or fragment are dropped. Patient
 * search puts names in `?q=`, and signed storage URLs carry credentials in theirs.
 */
export function scrubUrlData(data: Readonly<Record<string, unknown>>): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(data)
      .filter(([key]) => !URL_PART_KEYS.includes(key))
      .map(([key, value]) => [
        key,
        URL_KEYS.includes(key) && typeof value === 'string' ? stripUrlQuery(value) : value,
      ]),
  );
}
