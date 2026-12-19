export type SwatchKeyDirection = 'ltr' | 'rtl';

/**
 * The swatch to move to for a key press in the colour radiogroup, or null for a key that
 * does nothing. `current` is -1 when none is chosen (any arrow then goes to the first).
 * ArrowRight is next in LTR and previous in RTL (ArrowLeft the opposite); ArrowDown / ArrowUp
 * are next / previous; Home and End jump to the ends; the arrows wrap at both ends.
 */
export function swatchKeyIndex(
  current: number,
  key: string,
  dir: SwatchKeyDirection,
  count: number,
): number | null {
  if (count <= 0) return null;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  const forward = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
  const backward = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
  const isNext = key === forward || key === 'ArrowDown';
  const isPrevious = key === backward || key === 'ArrowUp';
  if (!isNext && !isPrevious) return null;
  if (current < 0) return 0;
  return isNext ? (current + 1) % count : (current - 1 + count) % count;
}
