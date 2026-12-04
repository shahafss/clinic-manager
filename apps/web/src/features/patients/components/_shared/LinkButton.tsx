'use client';

import type { ButtonHTMLAttributes, JSX } from 'react';

interface LinkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export function LinkButton({ children, icon, className, ...props }: LinkButtonProps): JSX.Element {
  return (
    <button
      type="button"
      className={`flex items-center gap-1 py-[5px] px-[9px] rounded-full border-none bg-transparent text-ink-2 text-xs font-semibold cursor-pointer transition-colors hover:bg-terra-soft hover:text-terra disabled:opacity-50 disabled:cursor-progress ${className ?? ''}`}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
