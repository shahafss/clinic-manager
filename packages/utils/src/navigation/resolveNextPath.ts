import { stripLocalePrefix } from '../i18n';

/** True for control characters, which browsers strip from URLs (`/\t/evil.example` → `//evil.example`). */
function hasControlChar(value: string): boolean {
  return Array.from(value).some((char) => {
    const code = char.charCodeAt(0);
    return code < 0x20 || code === 0x7f;
  });
}

/**
 * Returns the in-app path to open after sign-in: the `?next=` value when it is a same-origin
 * path, otherwise `fallback`. Absolute and protocol-relative URLs (`https://evil.example`,
 * `//evil.example`, `/\evil.example`) are rejected so `?next=` cannot be used as an open
 * redirect. A leading locale segment is removed because the locale-aware router adds the
 * current one.
 */
export function resolveNextPath(next: string | null | undefined, fallback: string): string {
  if (!next?.startsWith('/')) return fallback;
  if (next.startsWith('//') || next.includes('\\') || hasControlChar(next)) return fallback;
  return stripLocalePrefix(next);
}
