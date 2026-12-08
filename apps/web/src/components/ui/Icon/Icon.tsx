import type { JSX, SVGAttributes } from 'react';

import clsx from 'clsx';

import { ICON_PATHS, type IconName, type IconShape } from './iconPaths';

interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'name' | 'stroke'> {
  readonly name: IconName;
  readonly size?: number;
  readonly stroke?: number;
}

function renderShape(shape: IconShape, index: number): JSX.Element {
  switch (shape.type) {
    case 'path':
      return <path key={index} d={shape.d} />;
    case 'circle':
      return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} />;
    case 'rect':
      return (
        <rect
          key={index}
          x={shape.x}
          y={shape.y}
          width={shape.width}
          height={shape.height}
          rx={shape.rx}
        />
      );
  }
}

export function Icon({
  name,
  size = 18,
  stroke = 1.8,
  className,
  ...rest
}: IconProps): JSX.Element {
  const shapes: readonly IconShape[] = ICON_PATHS[name];
  return (
    <svg
      {...rest}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={clsx('shrink-0 max-w-none', className)}
    >
      {shapes.map(renderShape)}
    </svg>
  );
}
