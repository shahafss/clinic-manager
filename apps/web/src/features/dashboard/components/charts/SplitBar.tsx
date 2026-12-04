'use client';

import { useState, useEffect, type CSSProperties, type JSX } from 'react';

import { splitBarPercents } from '@clinic/utils/dashboard';

export interface SplitBarPart {
  value: number;
  /** Literal CSS color token string. */
  color: string;
  labelKey: string;
}

interface SplitBarProps {
  parts: SplitBarPart[];
  height?: number;
}

export function SplitBar({ parts, height = 12 }: SplitBarProps): JSX.Element {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setAnimated(true);
      return;
    }
    const timer = setTimeout(() => setAnimated(true), 400);
    return () => clearTimeout(timer);
  }, []);

  const percents = splitBarPercents(parts.map((p) => p.value));

  return (
    <div className="flex gap-[3px] w-full" style={{ height }} role="img" aria-label="split bar">
      {parts.map((part, i) => {
        const pct = percents[i] ?? 0;
        const segStyle: CSSProperties & Record<string, string | number> = {
          '--bar-color': part.color,
          '--bar-width': `${pct}%`,
          transitionDelay: `${i * 120}ms`,
        };

        return (
          <div
            key={part.labelKey}
            className="cm-bar-segment rounded-pill [background:var(--bar-color)] w-0 transition-[width] duration-[1s] [transition-timing-function:cubic-bezier(0.3,0.7,0.2,1)] data-[animated=true]:[width:var(--bar-width,0%)] motion-reduce:![width:var(--bar-width,0%)] motion-reduce:!transition-none"
            style={segStyle}
            title={part.labelKey}
            aria-label={`${part.labelKey} ${pct.toFixed(1)}%`}
            data-animated={animated}
          />
        );
      })}
    </div>
  );
}
