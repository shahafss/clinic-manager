import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

import { APP_ROUTE_SEGMENTS, GUEST_PATHS, HOME_PATH, LOGIN_PATH } from '@/lib/routes';

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // The access token lives in memory on the client, not in a cookie.
  // The only durable auth signal in middleware is the refresh token cookie.
  // Presence = "likely authenticated"; absence = "definitely unauthenticated".
  const hasRefreshToken = request.cookies.has('refresh_token');

  const isProtected = APP_ROUTE_SEGMENTS.some(
    (seg) => pathname === `/${seg}` || pathname.startsWith(`/${seg}/`),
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

  if (GUEST_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (hasRefreshToken) {
      return NextResponse.redirect(new URL(HOME_PATH, request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    ...APP_ROUTE_SEGMENTS.map((s) => `/${s}/:path*`),
    ...APP_ROUTE_SEGMENTS.map((s) => `/${s}`),
    ...GUEST_PATHS,
  ],
};
