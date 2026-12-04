'use client';
import type { JSX } from 'react';

interface SectionTitleProps {
  children: React.ReactNode;
}

export function SectionTitle({ children }: SectionTitleProps): JSX.Element {
  return <span className="font-display text-md font-bold text-ink tracking-tight">{children}</span>;
}
