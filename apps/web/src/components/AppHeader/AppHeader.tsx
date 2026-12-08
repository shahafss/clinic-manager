'use client';

import { useState, type JSX } from 'react';

import { useLocale } from 'next-intl';

import { DEFAULT_LOCALE, LocaleSchema } from '@clinic/shared';
import { isAppRoute, isGuestOnlyPath, pickHeaderSet } from '@clinic/utils/marketing';

import { usePathname } from '@/i18n/routing';
import { APP_ROUTE_SEGMENTS, GUEST_PATHS } from '@/lib/routes';
import { useCurrentUser } from '@/features/auth/api/useCurrentUser';
import { AppHeaderItems } from '@/components/AppHeader/AppHeaderItems';
import { GuestHeader } from '@/components/AppHeader/GuestHeader';
import { HeaderBrand } from '@/components/AppHeader/HeaderBrand';
import { MobileNavDrawer } from '@/components/AppHeader/MobileNavDrawer';

/**
 * The one site header for every page and every state: a single 78px frame that
 * holds one of three item sets, chosen by `pickHeaderSet` so the header never
 * shows one set and then the other:
 *
 * - guest set (`GuestHeader`): the homepage and the auth pages, drawn at once
 *   in the server HTML, and a signed-out visitor elsewhere;
 * - signed-in set (`AppHeaderItems`): a known user;
 * - shared items (the wordmark only): every other page until the session query
 *   settles, and an app route with no user (a momentary cookie mismatch or a
 *   redirect to sign-in under way).
 *
 * It owns the drawer state. No cookie is read here and the layout passes no
 * sign-in prop, so nothing stops the marketing pages from being static later.
 */
export function AppHeader(): JSX.Element {
  const { data: user, status } = useCurrentUser();
  const currentLocale = LocaleSchema.safeParse(useLocale()).data ?? DEFAULT_LOCALE;
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const headerSet = pickHeaderSet({
    isGuestOnly: isGuestOnlyPath(pathname, GUEST_PATHS),
    isAppRoute: isAppRoute(pathname, APP_ROUTE_SEGMENTS),
    isPending: status === 'pending',
    hasUser: Boolean(user),
  });

  return (
    <header
      className="sticky top-0 z-50 box-border h-[var(--pc-header-h)] border-0 border-b border-solid border-pc-hair bg-white"
      data-testid="site-header"
    >
      {headerSet === 'guest' && (
        <GuestHeader onOpenMenu={() => setDrawerOpen(true)} isMenuOpen={drawerOpen} />
      )}
      {headerSet === 'app' && user && (
        <AppHeaderItems
          email={user.email}
          currentLocale={currentLocale}
          isMenuOpen={drawerOpen}
          onOpenMenu={() => setDrawerOpen(true)}
        />
      )}
      {headerSet === 'shared' && (
        <div className="pc-ui flex h-full w-full items-center px-[16px] sm:px-[24px] min-[1440px]:px-[40px]">
          <div className="inline-flex shrink-0 items-center" data-testid="logo-slot">
            <HeaderBrand href="/" compactOnPhone />
          </div>
        </div>
      )}
      {headerSet !== 'shared' && (
        <MobileNavDrawer
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          currentLocale={currentLocale}
          variant={headerSet}
          email={user?.email}
        />
      )}
    </header>
  );
}
