import type { JSX } from 'react';

import clsx from 'clsx';

import { BAND_SHAPES, type BandShapeName } from './bandShapes';

interface ShapesSvgProps {
  readonly set: (typeof BAND_SHAPES)[BandShapeName]['desktop'];
  readonly className: string;
}

export function ShapesSvg({ set, className }: ShapesSvgProps): JSX.Element {
  return (
    <svg
      viewBox={set.viewBox}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
      className={clsx('absolute inset-0 h-full w-full max-w-none', className)}
    >
      {set.polygons.map((polygon) => (
        <polygon key={polygon.points} points={polygon.points} className={polygon.fill} />
      ))}
    </svg>
  );
}
