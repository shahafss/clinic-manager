'use client';

import { type ButtonHTMLAttributes, type JSX } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  pill?: boolean;
  iconOnly?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border-0 bg-terra text-white hover:bg-terra-700',
  secondary: 'border border-line bg-surface text-ink-2 hover:bg-surface-2 hover:text-ink',
  ghost: 'border-0 bg-transparent text-ink-3 hover:bg-surface-2 hover:text-ink',
};

const TEXT_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-sm gap-1.5',
  md: 'px-4 py-2 text-sm gap-2',
  lg: 'px-5 py-2.5 text-md gap-2',
};

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'w-8 h-8',
  md: 'w-9 h-9',
  lg: 'w-11 h-11',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  pill = false,
  iconOnly = false,
  type = 'button',
  className = '',
  ...props
}: ButtonProps): JSX.Element {
  return (
    <button
      type={type}
      className={[
        'inline-flex items-center justify-center font-semibold cursor-pointer transition-colors duration-fast disabled:opacity-50 disabled:cursor-not-allowed',
        pill ? 'rounded-pill' : 'rounded-md',
        VARIANT_CLASSES[variant],
        iconOnly ? ICON_SIZE_CLASSES[size] : TEXT_SIZE_CLASSES[size],
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    />
  );
}
