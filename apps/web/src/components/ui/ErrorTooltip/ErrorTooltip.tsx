import type { HTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui/Icon/Icon';

interface ErrorTooltipProps extends HTMLAttributes<HTMLDivElement> {
  readonly id: string;
  readonly placement: 'above-start' | 'above-end';
}

/**
 * Error bubble of the auth forms. Always above its anchor, absolutely positioned
 * against the nearest `relative` ancestor, so an error never changes the layout.
 */
export function ErrorTooltip({
  id,
  placement,
  className,
  children,
  ...rest
}: ErrorTooltipProps): JSX.Element {
  const atEnd = placement === 'above-end';
  return (
    <div
      {...rest}
      id={id}
      role="alert"
      className={clsx(
        'pointer-events-none absolute bottom-full mb-[5px] z-[5] flex w-max items-start gap-[6px] rounded-pc-sm bg-pc-err px-[8px] py-[4px] font-pc text-[12.5px] leading-[1.4] text-white shadow-pc-pop',
        'max-w-full',
        atEnd ? 'end-0' : 'start-0',
        className,
      )}
    >
      <Icon name="alert" size={14} className="mt-[1px]" />
      <span className="min-w-0">{children}</span>
      <span
        aria-hidden="true"
        className={clsx(
          'absolute top-full h-0 w-0 border-x-[5px] border-t-[5px] border-solid border-x-transparent border-t-pc-err',
          atEnd ? 'end-[12px]' : 'start-[12px]',
        )}
      />
    </div>
  );
}
