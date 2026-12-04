import Link from 'next/link';

import type { JSX } from 'react';

/**
 * Root 404, rendered when the `[locale]` layout rejects an unknown segment (for example
 * `/xx`). The root layout is a pass-through, so this page supplies `<html>` and `<body>`.
 */
export default function RootNotFound(): JSX.Element {
  return (
    <html lang="he" dir="rtl">
      <body className="m-0 flex min-h-screen items-center justify-center bg-pc-ice px-[16px] font-sans text-pc-body">
        <main className="text-center" data-testid="root-not-found">
          <p className="m-0 text-[48px] font-bold text-pc-plum">404</p>
          <Link href="/" className="text-pc-crimson">
            קליניקה
          </Link>
        </main>
      </body>
    </html>
  );
}
