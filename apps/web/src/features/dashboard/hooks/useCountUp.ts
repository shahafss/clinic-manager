'use client';

import { useState, useEffect, useCallback } from 'react';
import { useFormatter } from 'next-intl';

import { countUpAt } from '@clinic/utils/dashboard';

interface UseCountUpOptions {
  /** Animation duration in ms. Default 1100. */
  duration?: number;
  /** Decimal places for formatting. Default 0. */
  decimals?: number;
  /** Delay before the animation starts, in ms. Default 120. */
  delay?: number;
}

/**
 * Animates a count-up from 0 to `target` using a cubic ease-out.
 * Returns the current formatted string value.
 *
 * Respects `prefers-reduced-motion`: when enabled, immediately returns the
 * fully formatted target without running the rAF loop.
 */
export function useCountUp(
  target: number,
  { duration = 1100, decimals = 0, delay = 120 }: UseCountUpOptions = {},
): string {
  const format = useFormatter();

  const formatValue = useCallback(
    (v: number) =>
      format.number(v, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [format, decimals],
  );

  const [displayValue, setDisplayValue] = useState<string>(() => formatValue(0));

  useEffect(() => {
    // SSR guard — window only exists on the client
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setDisplayValue(formatValue(target));
      return;
    }

    let rafId: number;
    let startTs: number | null = null;

    const tick = (ts: number) => {
      if (startTs === null) startTs = ts;
      const elapsed = ts - startTs;
      const current = countUpAt(target, elapsed, duration);
      setDisplayValue(formatValue(current));
      if (elapsed < duration) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayValue(formatValue(target));
      }
    };

    // Guaranteed final value even when rAF is throttled (background tab, export)
    const safetyTimer = setTimeout(
      () => setDisplayValue(formatValue(target)),
      delay + duration + 250,
    );

    const delayTimer = setTimeout(() => {
      rafId = requestAnimationFrame(tick);
    }, delay);

    return () => {
      clearTimeout(delayTimer);
      clearTimeout(safetyTimer);
      cancelAnimationFrame(rafId);
    };
  }, [target, duration, delay, formatValue]);

  return displayValue;
}
