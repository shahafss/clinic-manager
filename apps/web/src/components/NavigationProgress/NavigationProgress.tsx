'use client';
import NextTopLoader from 'nextjs-toploader';

import type { JSX } from 'react';

// Heartwood terracotta: matches --terra (#c97b5a) from styles/dashboard.css.
// The hex literal is intentional — nextjs-toploader processes this value for
// its shadow calculation; a CSS var() would produce a broken shadow string.
const TERRA = '#c97b5a';

export function NavigationProgress(): JSX.Element {
  return (
    <NextTopLoader color={TERRA} height={3} showSpinner={false} shadow={false} zIndex={9999} />
  );
}
