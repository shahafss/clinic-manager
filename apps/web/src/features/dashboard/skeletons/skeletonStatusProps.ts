import type { HTMLAttributes } from 'react';

/**
 * The accessibility attributes of a tile skeleton: a status of its own, or (inside the
 * loading screen, which is one status) hidden from assistive technology.
 */
export function skeletonStatusProps(
  decorative: boolean,
  label: string,
): HTMLAttributes<HTMLElement> {
  return decorative
    ? { 'aria-hidden': true }
    : { role: 'status', 'aria-busy': true, 'aria-label': label };
}
