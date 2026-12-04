'use client';
import type { JSX } from 'react';

interface LegendItem {
  /** Literal CSS color token or hex, e.g. 'var(--terra)' or '#c97b5a'. */
  color: string;
  /** Raw display label (treatment type name, already resolved). */
  label: string;
  value: number | string;
}

interface LegendProps {
  items: LegendItem[];
}

export function Legend({ items }: LegendProps): JSX.Element {
  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-[6px]">
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-2 text-sm">
          <span
            className="w-[10px] h-[10px] rounded-[3px] flex-shrink-0"
            style={{ background: item.color } as React.CSSProperties & Record<string, string>}
            aria-hidden="true"
          />
          <span className="flex-1 text-ink-2 whitespace-nowrap overflow-hidden text-ellipsis">
            {item.label}
          </span>
          <span className="[font-variant-numeric:tabular-nums] text-ink font-semibold flex-shrink-0">
            {item.value}
          </span>
        </li>
      ))}
    </ul>
  );
}
