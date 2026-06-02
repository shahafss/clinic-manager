'use client';

import styles from './Delta.module.css';
import { Icon } from './Icon';

interface DeltaProps {
  value?: number;
  suffix?: string;
}

export function Delta({ value, suffix = '%' }: DeltaProps): JSX.Element | null {
  if (value === undefined) return null;

  const isUp = value >= 0;

  return (
    <span className={`${styles.pill} ${isUp ? styles.up : styles.down}`}>
      <Icon name={isUp ? 'arrowUp' : 'arrowDown'} size={12} stroke={2.6} aria-hidden />
      {isUp ? '+' : ''}
      {value}
      {suffix}
    </span>
  );
}
