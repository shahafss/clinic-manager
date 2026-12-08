'use client';
import NextTopLoader from 'nextjs-toploader';

import type { JSX } from 'react';

export function NavigationProgress(): JSX.Element {
  return (
    <NextTopLoader
      color="var(--pc-teal)"
      height={3}
      showSpinner={false}
      shadow={false}
      zIndex={9999}
    />
  );
}
