'use client';
import type { JSX } from 'react';

interface SectionIconProps {
  children: React.ReactNode;
}

export function SectionIcon({ children }: SectionIconProps): JSX.Element {
  return (
    <span className="w-8 h-8 rounded-sm bg-terra-soft text-terra flex items-center justify-center shrink-0">
      {children}
    </span>
  );
}
