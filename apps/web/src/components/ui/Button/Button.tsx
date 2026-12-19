import type { ButtonHTMLAttributes, JSX, Ref } from 'react';

import { Spinner } from '@/components/ui/Spinner/Spinner';

import { buttonClasses, type ButtonSize, type ButtonVariant } from './buttonClasses';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
  readonly iconOnly?: boolean;
  readonly loading?: boolean;
  readonly ref?: Ref<HTMLButtonElement>;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  iconOnly = false,
  loading = false,
  type = 'button',
  disabled,
  className,
  children,
  ref,
  'aria-busy': ariaBusy,
  ...rest
}: ButtonProps): JSX.Element {
  const classes = buttonClasses({ variant, size, fullWidth, iconOnly, loading });
  return (
    <button
      {...rest}
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || ariaBusy}
      className={className ? `${classes} ${className}` : classes}
    >
      {loading ? <Spinner size="sm" tone={variant === 'secondary' ? 'teal' : 'onColor'} /> : null}
      {children}
    </button>
  );
}
