import type { ButtonHTMLAttributes, JSX } from 'react';

import clsx from 'clsx';

import { Icon } from '@/components/ui/Icon/Icon';
import type { IconName } from '@/components/ui/Icon/iconPaths';

interface FabProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'children'
> {
  readonly 'aria-label': string;
  readonly icon: IconName;
}

/**
 * Floating button of the phone. z-40 sits above the page and the calendar, under the site
 * header (z-50, which holds the drawer and menus) and the toasts (z-[9999]).
 */
export function Fab({ icon, className, type = 'button', ...rest }: FabProps): JSX.Element {
  return (
    <button
      {...rest}
      type={type}
      className={clsx(
        'fixed bottom-[calc(18px+env(safe-area-inset-bottom))] end-[16px] z-40 m-0 inline-flex h-[54px] w-[54px] cursor-pointer items-center justify-center rounded-full border-0 bg-pc-teal p-0 text-white shadow-pc-fab transition-colors duration-150 ease-pc hover:bg-pc-teal-ink active:bg-pc-teal-ink motion-reduce:transition-none',
        className,
      )}
    >
      <Icon name={icon} size={24} />
    </button>
  );
}
