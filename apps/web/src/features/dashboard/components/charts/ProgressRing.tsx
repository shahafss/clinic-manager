'use client';

import { useState, useEffect, type ReactNode, type JSX } from 'react';

import { progressFraction } from '@clinic/utils/dashboard';

interface ProgressRingProps {
  value: number;
  max: number;
  size?: number;
  thickness?: number;
  /** Literal CSS color for the filled arc. */
  color?: string;
  /** Literal CSS color for the track. */
  trackColor?: string;
  children?: ReactNode;
}

export function ProgressRing({
  value,
  max,
  size = 150,
  thickness = 16,
  color = 'var(--terra)',
  trackColor = 'var(--surface-3)',
  children,
}: ProgressRingProps): JSX.Element {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAnimated(true);
      return;
    }
    const timer = setTimeout(() => setAnimated(true), 300);
    return () => clearTimeout(timer);
  }, []);

  const r = (size - thickness) / 2;
  const cx = size / 2;
  const circumference = 2 * Math.PI * r;
  const frac = progressFraction(value, max);
  const dashOffset = animated ? circumference * (1 - frac) : circumference;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="-rotate-90 block"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label={`${Math.round(frac * 100)}%`}
        role="img"
      >
        {/* Track */}
        <circle cx={cx} cy={cx} r={r} fill="none" stroke={trackColor} strokeWidth={thickness} />
        {/* Filled arc */}
        <circle
          cx={cx}
          cy={cx}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={thickness}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          className="cm-ring-circle transition-[stroke-dashoffset] duration-[1.2s] delay-[200ms] [transition-timing-function:cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:!transition-none"
        />
      </svg>

      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
