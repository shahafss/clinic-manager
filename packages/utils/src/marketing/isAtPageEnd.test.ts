import { isAtPageEnd } from './isAtPageEnd';

describe('isAtPageEnd', () => {
  it('is true exactly at the end', () => {
    expect(isAtPageEnd(1200, 800, 2000, 0)).toBe(true);
  });

  it('is true within tolerance', () => {
    expect(isAtPageEnd(1190, 800, 2000, 16)).toBe(true);
  });

  it('is false beyond tolerance', () => {
    expect(isAtPageEnd(1000, 800, 2000, 16)).toBe(false);
  });

  it('is true when the page is shorter than the viewport', () => {
    expect(isAtPageEnd(0, 800, 500, 0)).toBe(true);
  });

  it('is false at the top of a long page', () => {
    expect(isAtPageEnd(0, 800, 3000, 16)).toBe(false);
  });
});
