'use client';
import type { JSX } from 'react';

interface KickerProps {
  children: React.ReactNode;
}

export function Kicker({ children }: KickerProps): JSX.Element {
  return (
    <span className="block text-2xs font-bold text-ink-3 uppercase tracking-widest">
      {children}
    </span>
  );
}
