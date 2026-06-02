'use client';

import type { CSSProperties } from 'react';

import styles from './Avatar.module.css';

interface AvatarProps {
  initials: string;
  /** CSS color token, e.g. 'var(--terra)'. Passed as a CSS custom property. */
  color?: string;
  /** Side length in px. Passed as a CSS custom property. Default 38. */
  size?: number;
  ring?: boolean;
}

export function Avatar({ initials, color, size = 38, ring = false }: AvatarProps): JSX.Element {
  const style: CSSProperties & Record<string, string | number> = {
    '--avatar-color': color ?? 'var(--terra)',
    '--avatar-size': `${size}px`,
  };

  return (
    <div
      className={`${styles.avatar} ${ring ? styles.ring : ''}`}
      style={style}
      aria-label={initials}
    >
      {initials}
    </div>
  );
}
