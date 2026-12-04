'use client';
import type { JSX } from 'react';

// Heartwood line-icon set. Each path is a single <path d="..."> on a
// 24×24 viewBox with round linecap/linejoin. Decorative icons receive
// aria-hidden="true"; meaningful icons require a `title` prop.

const ICON_PATHS = {
  grid: 'M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z',
  calendar: 'M3 5h18v16H3zM3 9h18M8 2v4M16 2v4',
  users:
    'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M21 20v-1a4 4 0 0 0-3-3.8M16.5 4.2a3.5 3.5 0 0 1 0 6.6',
  leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.5 19 2c1 2.5 1.5 5.5 0 9a8 8 0 0 1-8 9M5 21c.5-4 2-7 6-9',
  plus: 'M12 5v14M5 12h14',
  userplus:
    'M16 20v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1M9.5 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 8v6M22 11h-6',
  receipt:
    'M5 3v18l2.5-1.5L10 21l2-1.5L14 21l2.5-1.5L19 21V3l-2.5 1.5L14 3l-2 1.5L10 3 7.5 4.5zM8 8h8M8 12h8M8 16h5',
  search: 'M21 21l-4.3-4.3M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16',
  bell: 'M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2',
  cake: 'M5 11h14v10H5zM4 21h16M12 7V4M9 4.5c0 1 1 1.5 1.5 1.5S12 5.5 12 4.5 11 2 10.5 2 9 3.5 9 4.5M12 11V7',
  note: 'M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5',
  chevron: 'M9 6l6 6-6 6',
  arrowUp: 'M12 19V5M5 12l7-7 7 7',
  arrowDown: 'M12 5v14M5 12l7 7 7-7',
  check: 'M20 6L9 17l-5-5',
  dots: 'M5 12h.01M12 12h.01M19 12h.01',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  refresh: 'M21 12a9 9 0 1 1-3-6.7M21 3v5h-5',
  pulse: 'M3 12h4l3 8 4-16 3 8h4',
  sun: 'M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10M12 1v3M12 20v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M1 12h3M20 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1',
} as const;

export type IconName = keyof typeof ICON_PATHS;

interface IconProps {
  name: IconName;
  /** Side length in px. Default 20. */
  size?: number;
  /** SVG strokeWidth. Default 1.7. */
  stroke?: number;
  /** Accessible name — required when the icon is meaningful (not decorative). */
  title?: string;
  'aria-hidden'?: boolean;
}

export function Icon({
  name,
  size = 20,
  stroke = 1.7,
  title,
  'aria-hidden': ariaHidden,
}: IconProps): JSX.Element {
  const d = ICON_PATHS[name];
  const isDecorative = ariaHidden === true || title === undefined;

  return (
    <svg
      className="block flex-shrink-0"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={isDecorative ? true : undefined}
      role={isDecorative ? undefined : 'img'}
    >
      {!isDecorative && title && <title>{title}</title>}
      <path d={d} />
    </svg>
  );
}
