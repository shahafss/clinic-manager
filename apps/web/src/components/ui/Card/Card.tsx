import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

interface CardProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section';
}

export function Card({ as: Tag = 'div', className, children, ...rest }: CardProps): JSX.Element {
  return (
    <Tag {...rest} className={clsx('rounded-pc-2xl bg-white shadow-pc-surface', className)}>
      {children}
    </Tag>
  );
}
