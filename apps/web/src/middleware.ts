import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIX = '/dashboard';
const LOGIN_PATH = '/login';

export function middleware(request: NextRequest): NextResponse {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith(PROTECTED_PREFIX)) {
    return NextResponse.next();
  }

  // The access token lives in memory on the client, not in a cookie.
  // The only durable auth signal available to middleware is the refresh token cookie.
  // If it is missing, the user is definitely unauthenticated; redirect to login.
  // (A present cookie does not guarantee validity — the token validation happens
  // client-side after the React app loads and calls /auth/refresh.)
  const hasRefreshToken = request.cookies.has('refresh_token');
  if (!hasRefreshToken) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
