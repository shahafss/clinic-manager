/**
 * True when `pathname` (locale prefix already stripped) is one of the given
 * top-level app route segments or sits beneath one of them.
 */
export function isAppRoute(pathname: string, segments: readonly string[]): boolean {
  return segments.some((segment) => {
    const root = `/${segment}`;
    return pathname === root || pathname.startsWith(`${root}/`);
  });
}
