import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

import { BAND_SHAPES, type BandShapeName } from './bandShapes';
import { ShapesSvg } from './ShapesSvg';

interface PastelBandProps extends HTMLAttributes<HTMLElement> {
  readonly shapes: BandShapeName;
  readonly as?: 'div' | 'main';
  readonly minHeight: 'page' | 'none';
}

export function PastelBand({
  shapes,
  as: Tag = 'div',
  minHeight,
  className,
  children,
  ...rest
}: PastelBandProps): JSX.Element {
  const set = BAND_SHAPES[shapes];
  return (
    <Tag
      {...rest}
      className={clsx(
        'relative flex items-start justify-center overflow-hidden bg-pc-ice px-[16px] py-[28px] sm:items-center sm:px-[40px] sm:py-[24px]',
        minHeight === 'page' && 'min-h-[var(--page-height)]',
        className,
      )}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 ltr:-scale-x-100">
        <ShapesSvg set={set.phone} className="sm:hidden" />
        <ShapesSvg set={set.desktop} className="hidden sm:block" />
      </div>
      <div className="relative z-[1] flex w-full justify-center">{children}</div>
    </Tag>
  );
}
