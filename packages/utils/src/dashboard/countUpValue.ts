/**
 * Cubic ease-out: starts fast, decelerates toward t=1.
 * t must be in [0, 1]; return value is also in [0, 1].
 */
export function easeOutCubic(t: number): number {
  return 1 - (1 - t) ** 3;
}

/**
 * Returns the animated count-up value for a given animation frame.
 *
 * @param target     The final numeric value to count up to.
 * @param elapsedMs  Milliseconds elapsed since the animation started.
 * @param durationMs Total animation duration in milliseconds.
 *
 * Returns `target` when `elapsedMs >= durationMs` (including the edge case
 * where both are 0).
 */
export function countUpAt(target: number, elapsedMs: number, durationMs: number): number {
  const progress = durationMs === 0 ? 1 : Math.min(1, elapsedMs / durationMs);
  return target * easeOutCubic(progress);
}
