import createIntlMiddleware from 'next-intl/middleware';
import type { NextRequest } from 'next/server';

import { routing } from '@/i18n/routing';
import { authGuard } from './middleware-auth';

const intl = createIntlMiddleware(routing);

export function middleware(request: NextRequest) {
  const intlResponse = intl(request);

  // If next-intl wants to redirect (locale normalisation), let it.
  if (intlResponse.status >= 300 && intlResponse.status < 400) {
    return intlResponse;
  }

  // Auth guard runs for access control, but we return intlResponse on
  // success to preserve the locale rewrite/headers that next-intl set.
  // Returning authGuard(request) directly would drop those, causing the
  // [locale] segment to miss on default-locale paths like `/`.
  const authResponse = authGuard(request);
  if (authResponse.status >= 300) {
    return authResponse;
  }

  return intlResponse;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|icon\\.svg).*)'],
};
