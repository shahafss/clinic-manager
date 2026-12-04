'use client';

import type { ButtonHTMLAttributes, JSX } from 'react';

interface GhostButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export function GhostButton({
  children,
  icon,
  className,
  ...props
}: GhostButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={`flex items-center gap-1.5 py-1.5 px-3 rounded-full border-none bg-transparent text-ink-2 text-sm font-semibold cursor-pointer transition-colors hover:bg-terra-soft hover:text-terra disabled:opacity-50 disabled:cursor-not-allowed ${className ?? ''}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
