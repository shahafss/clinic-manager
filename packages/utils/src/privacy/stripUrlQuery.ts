/**
 * Removes the query string and fragment from a URL or path, keeping everything before them.
 * Query strings can carry PHI or secrets (`/patients?q=<name>`, `/reset-password?token=…`),
 * so URLs sent to third parties such as Sentry go through this first.
 */
export function stripUrlQuery(url: string): string {
  const end = url.search(/[?#]/);
  return end === -1 ? url : url.slice(0, end);
}
