'use client';

import { useState, useEffect, type ReactNode, type JSX } from 'react';

import { donutSegments } from '@clinic/utils/dashboard';

export interface DonutSegment {
  value: number;
  /** Literal CSS color token string, e.g. 'var(--terra)' or '#c97b5a'. */
  color: string;
  labelKey: string;
}

interface DonutProps {
  segments: DonutSegment[];
  size?: number;
  thickness?: number;
  gap?: number;
  children?: ReactNode;
}

export function Donut({
  segments,
  size = 150,
  thickness = 18,
  gap = 3,
  children,
}: DonutProps): JSX.Element {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAnimated(true);
      return;
    }
    const timer = setTimeout(() => setAnimated(true), 250);
    return () => clearTimeout(timer);
  }, []);

  const r = (size - thickness) / 2;
  const cx = size / 2;
  const circumference = 2 * Math.PI * r;

  const geometrySegs = donutSegments(
    segments.map((s) => s.value),
    gap,
    circumference,
  );

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg
        className="-rotate-90 block"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        aria-label={segments.map((s) => s.labelKey).join(', ')}
        role="img"
      >
        {segments.map((seg, i) => {
          const geo = geometrySegs[i];
          if (!geo) return null;
          return (
            <circle
              key={seg.labelKey}
              cx={cx}
              cy={cx}
              r={r}
              fill="none"
              stroke={seg.color}
              strokeWidth={thickness}
              strokeLinecap="round"
              strokeDasharray={`${geo.dash} ${circumference - geo.dash}`}
              strokeDashoffset={animated ? geo.offset : circumference}
              className="cm-ring-circle transition-[stroke-dashoffset] duration-[1.1s] [transition-timing-function:cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:!transition-none"
              style={{ transitionDelay: `${i * 90}ms` }}
            >
              <title>{seg.labelKey}</title>
            </circle>
          );
        })}
      </svg>

      {children && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {children}
        </div>
      )}
    </div>
  );
}
