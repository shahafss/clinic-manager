'use client';

import { useEffect, useState } from 'react';

/**
 * Returns `false` during SSR and the first client render, then `true` after the
 * component has mounted on the client.
 *
 * Use it to defer rendering of values that legitimately differ between the
 * server and the browser — current time and the user's local timezone — so they
 * do not trip React hydration mismatches (#418 / #422 / #425). Render a
 * deterministic fallback until `mounted` is `true`, then the dynamic value.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
