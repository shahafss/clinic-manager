'use client';

import type { CSSProperties, JSX } from 'react';

interface AvatarProps {
  initials: string;
  /** CSS color token, e.g. 'var(--terra)'. Passed as a CSS custom property. */
  color?: string;
  /** Side length in px. Default 38. */
  size?: number;
  ring?: boolean;
}

export function Avatar({ initials, color, size = 38, ring = false }: AvatarProps): JSX.Element {
  const effectiveColor = color ?? 'var(--terra)';

  const style: CSSProperties = {
    width: size,
    height: size,
    background: `color-mix(in srgb, ${effectiveColor} 16%, white)`,
    color: `color-mix(in srgb, ${effectiveColor} 72%, #3a2f25)`,
    fontSize: size * 0.36,
    ...(ring && {
      border: '2px solid white',
      boxShadow: '0 0 0 1.5px var(--line-2)',
    }),
  };

  return (
    <div
      className="rounded-full flex-shrink-0 flex items-center justify-center font-ui font-bold select-none"
      style={style}
      aria-label={initials}
    >
      {initials}
    </div>
  );
}
