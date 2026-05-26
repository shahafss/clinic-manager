import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { APP_ROUTE_SEGMENTS, GUEST_PATHS, HOME_PATH, LOGIN_PATH } from '@/lib/routes';

export function authGuard(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Strip locale prefix (/en/dashboard → /dashboard) so the segment
  // constants in routes.ts remain locale-agnostic.
  const localePrefixRe = /^\/en(\/|$)/;
  const strippedPath = localePrefixRe.test(pathname)
    ? pathname.replace(localePrefixRe, '/')
    : pathname;

  // The access token lives in memory on the client, not in a cookie.
  // The only durable auth signal in middleware is the refresh token cookie.
  const hasRefreshToken = request.cookies.has('refresh_token');

  const isProtected = APP_ROUTE_SEGMENTS.some(
    (seg) => strippedPath === `/${seg}` || strippedPath.startsWith(`/${seg}/`),
  );

  if (isProtected) {
    if (!hasRefreshToken) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = LOGIN_PATH;
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  const isGuest = GUEST_PATHS.some((p) => strippedPath === p || strippedPath.startsWith(`${p}/`));

  if (isGuest) {
    if (hasRefreshToken) {
      return NextResponse.redirect(new URL(HOME_PATH, request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}
