/**
 * True when `pathname` (locale prefix already stripped) is the marketing
 * homepage or one of the given guest-only paths (sign-in, sign-up, …) or sits
 * beneath one of them. `/loginx` is not under `/login`.
 */
export function isGuestOnlyPath(pathname: string, guestPaths: readonly string[]): boolean {
  if (pathname === '/') return true;
  return guestPaths.some(
    (guestPath) => pathname === guestPath || pathname.startsWith(`${guestPath}/`),
  );
}
