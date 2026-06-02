import {
  sparklinePoints,
  sparklinePath,
  donutSegments,
  progressFraction,
  splitBarPercents,
} from './chartGeometry';

describe('sparklinePoints', () => {
  it('maps a single data point to the centre of the canvas', () => {
    const pts = sparklinePoints([5], 100, 40, 0);
    expect(pts).toHaveLength(1);
    // with a single point, x should be at the start (pad) and y at mid-height
    expect(pts[0]!.x).toBeCloseTo(0);
    expect(pts[0]!.y).toBeCloseTo(20); // mid of height=40 because flat-line treatment
  });

  it('returns all y values equal for a flat (all-equal) series', () => {
    const pts = sparklinePoints([3, 3, 3, 3], 100, 40, 2);
    const ys = pts.map((p) => p.y);
    expect(new Set(ys).size).toBe(1);
  });

  it('maps a normal multi-point series within the padded bounding box', () => {
    const pad = 4;
    const w = 120;
    const h = 50;
    const pts = sparklinePoints([0, 5, 2, 9, 3], w, h, pad);
    expect(pts).toHaveLength(5);
    pts.forEach((p) => {
      expect(p.x).toBeGreaterThanOrEqual(pad);
      expect(p.x).toBeLessThanOrEqual(w - pad);
      expect(p.y).toBeGreaterThanOrEqual(pad);
      expect(p.y).toBeLessThanOrEqual(h - pad);
    });
    // maximum value (9) should map to top (smallest y)
    const maxIdx = 3;
    const minY = Math.min(...pts.map((p) => p.y));
    expect(pts[maxIdx]!.y).toBeCloseTo(minY);
  });
});

describe('sparklinePath', () => {
  it('starts with M for the first point', () => {
    const path = sparklinePath([
      { x: 10, y: 20 },
      { x: 30, y: 15 },
    ]);
    expect(path).toMatch(/^M/);
  });

  it('produces a path that contains L segments after the first point', () => {
    const path = sparklinePath([
      { x: 10, y: 20 },
      { x: 30, y: 15 },
      { x: 50, y: 25 },
    ]);
    expect(path).toContain('L');
  });

  it('round-trips: the number of path commands equals the number of points', () => {
    const pts = [
      { x: 0, y: 0 },
      { x: 10, y: 5 },
      { x: 20, y: 10 },
    ];
    const path = sparklinePath(pts);
    // One M + two L
    const parts = path.trim().split(/(?=[ML])/);
    expect(parts).toHaveLength(pts.length);
  });
});

describe('donutSegments', () => {
  it('returns an empty array when total is zero', () => {
    expect(donutSegments([], 3, 100)).toEqual([]);
    expect(donutSegments([0, 0], 3, 100)).toHaveLength(2);
    const segs = donutSegments([0, 0], 3, 100);
    segs.forEach((s) => {
      expect(s.dash).toBe(0);
    });
  });

  it('fills the full circumference for a single segment (minus gap)', () => {
    const circ = 2 * Math.PI * 60; // r=60
    const gap = 4;
    const segs = donutSegments([1], gap, circ);
    expect(segs).toHaveLength(1);
    expect(segs[0]!.dash).toBeCloseTo(circ - gap, 1);
  });

  it('sums all dashes within gap tolerance of circumference for multiple segments', () => {
    const circ = 300;
    const gap = 3;
    const values = [3, 5, 2];
    const segs = donutSegments(values, gap, circ);
    const totalDash = segs.reduce((acc, s) => acc + s.dash, 0);
    const expectedDash = circ - gap * values.length;
    expect(totalDash).toBeCloseTo(expectedDash, 1);
  });
});

describe('progressFraction', () => {
  it('returns 0 when value is 0', () => {
    expect(progressFraction(0, 100)).toBe(0);
  });

  it('returns 1 when value equals max', () => {
    expect(progressFraction(100, 100)).toBe(1);
  });

  it('clamps to 1 when value exceeds max', () => {
    expect(progressFraction(150, 100)).toBe(1);
  });

  it('returns a mid-point fraction for a normal value', () => {
    expect(progressFraction(50, 200)).toBeCloseTo(0.25);
  });
});

describe('splitBarPercents', () => {
  it('returns all-zero array when total is zero', () => {
    const result = splitBarPercents([0, 0, 0]);
    expect(result).toEqual([0, 0, 0]);
  });

  it('returns a single-element array of 100 when there is one segment', () => {
    expect(splitBarPercents([42])).toEqual([100]);
  });

  it('sums to 100 for a normal split', () => {
    const result = splitBarPercents([3, 5, 2]);
    const total = result.reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(100, 5);
  });

  it('proportions match input ratios', () => {
    const result = splitBarPercents([1, 3]);
    expect(result[0]).toBeCloseTo(25);
    expect(result[1]).toBeCloseTo(75);
  });
});
