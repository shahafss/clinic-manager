import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { stripLocalePrefix } from '@clinic/utils/i18n';
import { isGuestOnlyPath } from '@clinic/utils/marketing';

import { APP_ROUTE_SEGMENTS, GUEST_PATHS, HOME_PATH, LOGIN_PATH } from '@/lib/routes';

export function authGuard(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // Strip locale prefix (/en/dashboard → /dashboard) so the segment
  // constants in routes.ts remain locale-agnostic.
  const strippedPath = stripLocalePrefix(pathname);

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

  // The marketing homepage is for signed-out visitors: a holder of the session
  // cookie goes to the dashboard, in the request's language (`/` → `/dashboard`,
  // `/en` → `/en/dashboard`). Legal pages and every other path are untouched.
  if (strippedPath === '/' && hasRefreshToken) {
    const homeUrl = request.nextUrl.clone();
    const localePrefix = strippedPath === pathname ? '' : `/${pathname.split('/')[1]}`;
    homeUrl.pathname = `${localePrefix}${HOME_PATH}`;
    return NextResponse.redirect(homeUrl);
  }

  // (`isGuestOnlyPath` also matches `/`; a signed-in visitor was handled above.)
  if (isGuestOnlyPath(strippedPath, GUEST_PATHS)) {
    if (hasRefreshToken) {
      return NextResponse.redirect(new URL(HOME_PATH, request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}
