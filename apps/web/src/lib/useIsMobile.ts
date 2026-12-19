'use client';

import { useEffect, useState } from 'react';

/**
 * Tracks whether the viewport is at or below the mobile breakpoint
 * (640px, the `max-[640px]` breakpoint). SSR-safe: returns `false` (desktop) until the
 * component mounts, so the first client paint owns the value and there is no
 * hydration mismatch. Feature 004 research D2.
 */
const MOBILE_MAX_WIDTH = 640;

export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${MOBILE_MAX_WIDTH}px)`);
    setIsMobile(query.matches);

    const handleChange = (event: MediaQueryListEvent) => setIsMobile(event.matches);
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  return isMobile;
}
