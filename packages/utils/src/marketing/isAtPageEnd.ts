/**
 * True when the viewport bottom is within `tolerancePx` of the page bottom.
 */
export function isAtPageEnd(
  scrollY: number,
  viewportHeight: number,
  scrollHeight: number,
  tolerancePx: number,
): boolean {
  return scrollY + viewportHeight >= scrollHeight - tolerancePx;
}
