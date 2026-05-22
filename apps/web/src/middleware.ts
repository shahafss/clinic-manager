import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIX = '/dashboard';
const LOGIN_PATH = '/login';
const DASHBOARD_PATH = '/dashboard';

// Pages that authenticated users have no reason to reach.
const GUEST_PATHS = ['/login', '/signup', '/forgot-password'] as const;

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  // The access token lives in memory on the client, not in a cookie.
  // The only durable auth signal in middleware is the refresh token cookie.
  // Presence = "likely authenticated"; absence = "definitely unauthenticated".
  // An invalid-but-present cookie is harmless: the API will reject /auth/refresh
  // and the client-side fetchWithAuth will clear the token store.
  const hasRefreshToken = request.cookies.has('refresh_token');

  // Protect dashboard: unauthenticated users go to /login.
  if (pathname.startsWith(PROTECTED_PREFIX)) {
    if (!hasRefreshToken) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = LOGIN_PATH;
      loginUrl.searchParams.set('next', pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Protect auth pages: authenticated users are redirected to the dashboard.
  if (GUEST_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (hasRefreshToken) {
      return NextResponse.redirect(new URL(DASHBOARD_PATH, request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/login', '/signup', '/forgot-password'],
};
