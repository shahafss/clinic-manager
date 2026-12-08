import type { ComponentProps, JSX } from 'react';

import {
  buttonClasses,
  type ButtonSize,
  type ButtonVariant,
} from '@/components/ui/Button/buttonClasses';
import { Link } from '@/i18n/routing';

interface ButtonLinkProps extends ComponentProps<typeof Link> {
  readonly variant?: ButtonVariant;
  readonly size?: ButtonSize;
  readonly fullWidth?: boolean;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  ...rest
}: ButtonLinkProps): JSX.Element {
  const classes = buttonClasses({ variant, size, fullWidth });
  return <Link {...rest} className={className ? `${classes} ${className}` : classes} />;
}
