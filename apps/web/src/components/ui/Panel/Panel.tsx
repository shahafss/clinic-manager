import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

interface PanelProps extends HTMLAttributes<HTMLElement> {
  readonly as?: 'div' | 'section';
}

/** White surface with a hairline edge and no shadow; `className` is for layout only. */
export function Panel({ as: Tag = 'div', className, ...rest }: PanelProps): JSX.Element {
  return (
    <Tag
      {...rest}
      className={clsx(
        'rounded-pc-xl border border-solid border-pc-hair bg-white font-pc text-pc-body',
        className,
      )}
    />
  );
}
