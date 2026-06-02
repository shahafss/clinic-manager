export interface Point {
  x: number;
  y: number;
}

/**
 * Maps a numeric data array to SVG coordinate points within a padded bounding box.
 * Handles single-point and flat-line (all-equal values) series gracefully by
 * treating the data span as 1 so a horizontal mid-line is produced.
 */
export function sparklinePoints(
  data: number[],
  width: number,
  height: number,
  pad: number,
): Point[] {
  if (data.length === 0) return [];

  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min;
  const usableW = width - pad * 2;
  const usableH = height - pad * 2;
  const count = data.length;

  return data.map((d, i) => {
    const x = count === 1 ? pad : pad + (i / (count - 1)) * usableW;
    // Flat line or single point: centre all points vertically at mid-height
    const y = span === 0 ? pad + usableH / 2 : pad + (1 - (d - min) / span) * usableH;
    return { x, y };
  });
}

/**
 * Converts an array of SVG points into an SVG path string (`M x y L x y …`).
 */
export function sparklinePath(points: Point[]): string {
  if (points.length === 0) return '';
  return points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(' ');
}

export interface DonutSegment {
  /** Length of the visible arc stroke. */
  dash: number;
  /** strokeDashoffset that positions this segment on the circle. */
  offset: number;
}

/**
 * Computes strokeDasharray/strokeDashoffset values for each donut segment.
 * When the total is zero every segment gets dash=0 (circle remains invisible).
 *
 * @param values      Per-segment numeric values.
 * @param gap         Visual gap (px) between segments.
 * @param circumference  2πr of the SVG circle.
 */
export function donutSegments(
  values: number[],
  gap: number,
  circumference: number,
): DonutSegment[] {
  if (values.length === 0) return [];

  const total = values.reduce((s, v) => s + v, 0);

  if (total === 0) {
    return values.map(() => ({ dash: 0, offset: 0 }));
  }

  let accumulated = 0;
  return values.map((v) => {
    const frac = v / total;
    const seg = circumference * frac;
    const dash = Math.max(0, seg - gap);
    const offset = circumference * (1 - accumulated);
    accumulated += frac;
    return { dash, offset };
  });
}

/**
 * Returns the fraction of `value` relative to `max`, clamped to [0, 1].
 */
export function progressFraction(value: number, max: number): number {
  return Math.min(1, Math.max(0, value / max));
}

/**
 * Converts an array of values to percentage widths that sum to 100.
 * Returns all-zero array when the total is zero.
 */
export function splitBarPercents(values: number[]): number[] {
  const total = values.reduce((s, v) => s + v, 0);
  if (total === 0) return values.map(() => 0);
  return values.map((v) => (v / total) * 100);
}
